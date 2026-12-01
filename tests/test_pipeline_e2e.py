"""End-to-end proof that the pipeline really: FINDS an app, BUILDS it, TESTS it, SECURITY-CHECKS it and UPLOADS it,
and that every gate really BLOCKS bad output.

What is real here: the orchestrator, ledger, ranking maths, task routing, design/API/secret/SAST/DAST gates, the test run
(npm test in a scrubbed environment), local attack probes against a started server, the publish step and its
secret scan, and the git/gh upload sequence (a stand-in `gh` records the calls).
What is scripted: the model's replies (mock backend) so the run is free, offline and deterministic.
Live variants (real discovery data, real model) are at the bottom and skip themselves when keys/network are absent.

Run:  python3 -m unittest tests.test_pipeline_e2e -v
"""
import json
import os
import shutil
import stat
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from orchestrator import secrets_guard, sources, verify  # noqa: E402

ORG_IDS = {a["id"] for a in json.loads((ROOT / "data" / "org.json").read_text())["agents"]}
STAGES = ["discover", "rank", "decide", "plan", "design", "build", "api-check", "design-review", "test", "security", "marketing", "publish", "team-review"]
FAKE_KEY = "sk-" + "ant-" + "Zq8Lm2Vx9TnR4bYc7WdH3sKp"
HAVE_NODE = shutil.which("node") is not None and shutil.which("npm") is not None


def run_pipeline(scenario="good", publish="folder", extra_env=None, args=(), home=None):
    """Run the real orchestrator in an isolated temp home. Returns (returncode, home, output)."""
    home = Path(home) if home else Path(tempfile.mkdtemp(prefix="agency-e2e-"))
    env = {k: v for k, v in os.environ.items() if not k.endswith("_API_KEY")}
    env.update(AGENCY_DATA_ROOT=str(home), LLM_BACKEND="mock", MOCK_SCENARIO=scenario)
    env.update(extra_env or {})
    r = subprocess.run([sys.executable, "-m", "orchestrator.run_daily", "--backend", "mock", "--publish", publish, "--force", *args],
                       cwd=str(ROOT), env=env, capture_output=True, text=True, timeout=240)
    return r.returncode, home, r.stdout + r.stderr


def j(home, rel):
    return json.loads((home / rel).read_text())


def published_dirs(home):
    d = home / "projects"
    return [p for p in d.iterdir() if p.is_dir()] if d.exists() else []


@unittest.skipUnless(HAVE_NODE, "node and npm are required to run the generated app's tests")
class HappyPath(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rc, cls.home, cls.out = run_pipeline("good")
        cls.state = j(cls.home, "data/state.json")
        cls.record = j(cls.home, "data/projects.json")["projects"][0]

    def test_pipeline_succeeds_and_every_stage_ran_in_order(self):
        self.assertEqual(self.rc, 0, self.out)
        self.assertEqual([s["name"] for s in self.state["stages"]], STAGES)
        self.assertTrue(all(s["status"] == "done" for s in self.state["stages"]), self.state["stages"])

    def test_FINDS_an_app_ideas_were_scouted_ranked_and_the_best_was_chosen(self):
        ideas = list((self.home / "data" / "ideas").glob("*.json"))
        self.assertEqual(len(ideas), 1)
        ranked = json.loads(ideas[0].read_text())["ideas"]
        self.assertGreaterEqual(len(ranked), 3, "scouts should surface several candidates")
        totals = [i["total"] for i in ranked]
        self.assertEqual(totals, sorted(totals, reverse=True), "ideas must be ranked best-first")
        self.assertEqual(self.record["slug"], ranked[0]["slug"], "the top-ranked idea must be the one built")
        events = (self.home / "data" / "events.jsonl").read_text()
        for scout in ("res-hacker-news-scout", "res-github-trending-scout", "res-reddit-pain-scout"):
            self.assertIn(scout, events, scout + " never ran")

    def test_PLANS_tasks_are_assigned_to_real_agents(self):
        tasks = j(self.home, "data/tasks.json")["tasks"]
        self.assertGreaterEqual(len(tasks), 6)
        for t in tasks:
            self.assertIn(t["assignee"], ORG_IDS, "task assigned to a non-existent agent: %r" % t)
        self.assertTrue({"prd", "des", "qa", "sec", "mkt"} <= {t["division"] for t in tasks}, "plan must cover product, design, QA, security, marketing")

    def test_BUILDS_a_real_project_with_design_docs_and_licence(self):
        (proj,) = published_dirs(self.home)
        for f in ("index.html", "agency.json", "app.test.js", "package.json", "README.md", "LICENSE", "SECURITY.md", "SECURITY-REPORT.md",
                  "DESIGN.md", "design/tokens.css", "design/base.css", "design/BRIEF.md", "marketing/launch-drafts.md"):
            self.assertTrue((proj / f).exists(), "missing " + f)
        self.assertIn("var(--c-", (proj / "design" / "base.css").read_text(), "design tokens must be used")
        self.assertIn("MIT License", (proj / "LICENSE").read_text())

    def test_TESTS_really_ran_and_pass_when_rerun_independently(self):
        self.assertEqual(self.record["tests"], {"passed": True, "ran": "npm test"})
        (proj,) = published_dirs(self.home)
        r = subprocess.run(["npm", "test", "--silent"], cwd=str(proj), capture_output=True, text=True, timeout=120)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_SECURITY_checks_really_ran_including_local_attack_probes(self):
        sec = j(self.home, "data/runs/%s-security.json" % self.record["date"] if (self.home / "data/runs").exists() else "")
        self.assertTrue(sec["passed"])
        tools = {f["tool"] for f in sec["findings"]}
        self.assertIn("dast", tools, "local attack probes did not run")
        self.assertIn("ai-review", tools, "AI code review did not run")
        # independent re-run: starts the published app and probes it for real
        (proj,) = published_dirs(self.home)
        findings = verify.static_audit(proj) + verify.dast_local(proj)
        self.assertTrue(verify.gate(findings)[0], "published app has blocking findings: %r" % [f for f in findings if f["severity"] in verify.BLOCKING])
        self.assertEqual(secrets_guard.scan_tree(proj), [], "published project contains secret-shaped content")

    def test_UPLOADS_the_project_is_published_and_recorded(self):
        (proj,) = published_dirs(self.home)
        self.assertTrue(proj.name.endswith(self.record["slug"]))
        self.assertEqual(self.record["status"], "published")
        self.assertEqual(self.record["published"]["mode"], "folder")
        self.assertEqual(self.record["path"], "projects/" + proj.name)
        self.assertFalse(list((self.home / "workspace").glob("*")), "workspace must be cleaned up")

    def test_nothing_secret_or_personal_is_written_to_public_data(self):
        self.assertEqual(secrets_guard.scan_tree(self.home / "data"), [])
        blob = "".join(p.read_text(errors="ignore") for p in (self.home / "data").rglob("*") if p.is_file())
        self.assertNotIn(str(Path.home()), blob, "local home path leaked into public data")

    def test_provider_health_is_recorded_without_keys(self):
        prov = j(self.home, "data/providers.json")
        self.assertEqual({p["name"] for p in prov["providers"]}, {"anthropic", "gemini", "openrouter", "groq", "mistral", "cerebras", "github", "ollama"})
        self.assertNotIn("key", json.dumps(prov).lower().replace("last_error", ""))


@unittest.skipUnless(HAVE_NODE, "node and npm are required")
class GatesBlockBadWork(unittest.TestCase):
    """If a gate is not real, one of these would publish. None may."""

    def assert_blocked(self, scenario, expect_in_error):
        rc, home, out = run_pipeline(scenario)
        self.assertNotEqual(rc, 0, "pipeline should have failed:\n" + out)
        self.assertEqual(j(home, "data/state.json")["status"], "blocked")
        self.assertEqual(published_dirs(home), [], "NOTHING may be uploaded when a gate fails")
        runs = j(home, "data/runs/%s.json" % next((home / "data/runs").glob("*[0-9].json")).stem)
        self.assertIn(expect_in_error.lower(), runs["record"]["error"].lower())
        return home, runs

    def test_vulnerable_app_is_caught_by_the_attack_probes_and_blocked(self):
        home, _ = self.assert_blocked("xss", "security gate failed")
        sec = next((home / "data/runs").glob("*-security.json"))
        findings = json.loads(sec.read_text())["findings"]
        self.assertTrue(any(f["tool"] == "dast" and f["severity"] == "high" and "xss" in f["title"].lower() for f in findings), findings)

    def test_leaked_api_key_is_caught_and_never_written_anywhere(self):
        home, _ = self.assert_blocked("secret", "security gate failed")
        findings = json.loads(next((home / "data/runs").glob("*-security.json")).read_text())["findings"]
        self.assertTrue(any(f["tool"] == "secret-guard" and f["severity"] == "critical" for f in findings), findings)
        for p in home.rglob("*"):
            if p.is_file() and "workspace" not in p.parts:
                self.assertNotIn(FAKE_KEY, p.read_text(errors="ignore"), "key leaked into " + str(p))

    def test_failing_tests_block_the_release(self):
        self.assert_blocked("failing-tests", "tests failing")

    def test_keyed_api_in_a_static_app_is_flagged_by_the_api_check(self):
        rc, home, out = run_pipeline("keyed-api")
        rec = j(home, "data/projects.json")["projects"][0]
        self.assertTrue(rec["api_issues"], "a keyed API in a static app must be reported:\n" + out)
        self.assertIn("needs apikey", rec["api_issues"][0].lower())


@unittest.skipUnless(HAVE_NODE and shutil.which("git"), "node and git are required")
class UploadToGitHub(unittest.TestCase):
    def test_repo_mode_runs_the_gh_upload_sequence_with_the_token_only_in_gh_environment(self):
        shim_dir = Path(tempfile.mkdtemp(prefix="gh-shim-"))
        shim = shim_dir / "gh"
        shim.write_text('#!/usr/bin/env bash\nD="$(cd "$(dirname "$0")" && pwd)"\necho "$@" >> "$D/calls.log"\n'
                        '[ -n "$GH_TOKEN" ] && echo present >> "$D/env.log" || echo missing >> "$D/env.log"\n'
                        'if [ "$1 $2" = "repo view" ]; then echo "https://github.com/test-owner/shim-repo"; fi\nexit 0\n')
        shim.chmod(shim.stat().st_mode | stat.S_IEXEC)
        token = "ghp_" + "T" * 36
        rc, home, out = run_pipeline("good", publish="repo", extra_env={"PATH": str(shim_dir) + os.pathsep + os.environ["PATH"], "PUBLISH_TOKEN": token})
        self.assertEqual(rc, 0, out)
        calls = (shim_dir / "calls.log").read_text().splitlines()
        create = next(c for c in calls if c.startswith("repo create"))
        self.assertIn("--public", create)
        self.assertIn("--push", create)
        self.assertTrue(any(c.startswith("repo edit") and "--add-topic" in c for c in calls), "topics should be set")
        self.assertEqual(set((shim_dir / "env.log").read_text().split()), {"present"}, "gh must receive the token via its environment")
        self.assertNotIn(token, "".join(calls), "token must never be passed as an argument")
        rec = j(home, "data/projects.json")["projects"][0]
        self.assertEqual(rec["repo_url"], "https://github.com/test-owner/shim-repo")
        for p in (home / "data").rglob("*"):
            if p.is_file():
                self.assertNotIn(token, p.read_text(errors="ignore"), "token leaked into " + str(p))

    def test_repo_mode_without_a_token_refuses_to_upload(self):
        rc, home, out = run_pipeline("good", publish="repo", extra_env={"PUBLISH_TOKEN": ""})
        self.assertNotEqual(rc, 0)
        self.assertIn("PUBLISH_TOKEN", out + json.dumps(j(home, "data/state.json")) + "".join(p.read_text() for p in (home / "data/runs").glob("*.json")))


@unittest.skipUnless(HAVE_NODE, "node and npm are required")
class HireAndFire(unittest.TestCase):
    """The core idea: agents that keep making mistakes are FIRED and a NEW agent is HIRED for the role."""
    LEAD = "fe-web-frontend-lead"

    def card(self, home, aid):
        return j(home, "data/performance.json")["agents"][aid]

    def test_three_strikes_then_fired_archived_replaced_and_the_successor_does_the_next_run(self):
        home = Path(tempfile.mkdtemp(prefix="agency-hr-"))
        for strike in (1, 2):
            rc, _, out = run_pipeline("failing-tests", home=home)
            self.assertNotEqual(rc, 0)
            self.assertEqual(self.card(home, self.LEAD)["consecutive_bad"], strike)
            self.assertEqual(self.card(home, self.LEAD)["status"], "active" if strike == 1 else "probation", "probation after 2 bad runs")
            self.assertFalse((home / "agency" / "hr_overrides.json").exists(), "nobody may be fired before strike three")
        run_pipeline("failing-tests", home=home)                      # strike three
        ov = j(home, "agency/hr_overrides.json")
        self.assertIn(self.LEAD, ov["retired"])
        hire = next(h for h in ov["hires"] if h["replaces"] == self.LEAD)
        self.assertEqual(hire["id"], self.LEAD + "-g2")
        self.assertEqual((hire["level"], hire["team"], hire["division"]), (3, "Web Frontend", "fe"), "same role as the fired agent")
        card = self.card(home, self.LEAD)
        self.assertEqual((card["status"], card["replaced_by"]), ("fired", self.LEAD + "-g2"))
        # archived, removed from the active roster, successor defined with lessons
        self.assertTrue((home / "agency" / "retired" / (self.LEAD + ".md")).exists())
        self.assertFalse((home / ".claude" / "agents" / (self.LEAD + ".md")).exists())
        new_md = (home / ".claude" / "agents" / (self.LEAD + "-g2.md")).read_text()
        self.assertIn("Lessons from your predecessor", new_md)
        self.assertRegex(new_md, r"\ntools: [^\n]*\n")
        self.assertNotIn("Bash", new_md.split("---")[1], "a hire can never be granted a shell")
        # lessons come only from the fixed table, never from model output
        from orchestrator import hr
        fixed = {v[1] for v in hr.MISTAKES.values()}
        self.assertTrue(hire["lessons"] and set(hire["lessons"]) <= fixed)
        # org chart: the old lead's reports now report to the successor
        org = j(home, "data/org.json")
        reports = [a for a in org["agents"] if a["team"] == "Web Frontend" and a["level"] == 4]
        self.assertTrue(reports and all(a["reports_to"] == self.LEAD + "-g2" for a in reports))
        self.assertIn(self.LEAD, org["hr"]["retired"])
        events = (home / "data" / "events.jsonl").read_text()
        self.assertIn("FIRED:", events); self.assertIn("HIRED:", events)
        # the NEXT run is done by the successor, and it earns its own scorecard
        rc, _, out = run_pipeline("good", home=home)
        self.assertEqual(rc, 0, out)
        build_events = [json.loads(l) for l in (home / "data" / "events.jsonl").read_text().splitlines() if '"stage": "build"' in l]
        self.assertIn(self.LEAD + "-g2", {e["agent"] for e in build_events})
        self.assertEqual(self.card(home, self.LEAD + "-g2")["ok_runs"], 1)
        self.assertEqual(self.card(home, self.LEAD)["runs"], 3, "the fired agent must not be scored again")

    def test_a_critical_mistake_such_as_leaking_a_key_means_immediate_dismissal(self):
        rc, home, out = run_pipeline("secret")
        self.assertNotEqual(rc, 0)
        ov = j(home, "agency/hr_overrides.json")
        self.assertIn(self.LEAD, ov["retired"], "secret leak is critical: fired on the first offence")
        self.assertIn("secret-leak", ov["retired"][self.LEAD]["reason"])
        self.assertTrue(any("never write keys" in x.lower() for x in ov["hires"][0]["lessons"]))

    def test_a_clean_run_never_fires_anyone(self):
        rc, home, out = run_pipeline("good")
        self.assertEqual(rc, 0, out)
        self.assertFalse((home / "agency" / "hr_overrides.json").exists())
        perf = j(home, "data/performance.json")
        self.assertTrue(perf["agents"] and all(c["status"] == "active" and c["consecutive_bad"] == 0 for c in perf["agents"].values()))

    def test_hr_can_be_switched_off(self):
        rc, home, out = run_pipeline("secret", extra_env={"AGENCY_HR": "off"})
        self.assertFalse((home / "agency" / "hr_overrides.json").exists(), "AGENCY_HR=off must disable firing and hiring")
        self.assertEqual(self.card(home, self.LEAD)["bad_runs"], 1, "scorecards are still kept")

    def test_policy_thresholds_and_protections(self):
        from orchestrator import hr
        pol = hr.load_policy()
        def card(n_bad, crit=False, runs=5):
            recent = [{"ok": False, "sev": "critical" if crit and i == n_bad - 1 else "major", "codes": ["failing-tests-unfixed"]} for i in range(n_bad)]
            return {"runs": runs, "consecutive_bad": n_bad, "recent": recent}
        self.assertEqual(hr.decide(card(0), 4, pol), "ok")
        self.assertEqual(hr.decide(card(1), 4, pol), "ok")
        self.assertEqual(hr.decide(card(2), 4, pol), "probation")
        self.assertEqual(hr.decide(card(3), 4, pol), "fire")
        self.assertEqual(hr.decide(card(1, crit=True), 4, pol), "fire", "critical = immediate")
        self.assertEqual(hr.decide(card(3), 1, pol), "human", "C-suite is protected from automatic firing")
        self.assertEqual(hr.decide(card(3), 0, pol), "human", "the CEO is protected")

    def test_every_mistake_code_has_a_fixed_lesson_and_severity(self):
        from orchestrator import hr
        for code, (sev, lesson) in hr.MISTAKES.items():
            self.assertIn(sev, ("minor", "major", "critical"))
            self.assertTrue(lesson.endswith(".") and len(lesson) > 30, code)
            self.assertNotRegex(lesson.lower(), r"ignore|disregard|override|system prompt", code + " lesson must not contain steerable text")


class LiveDiscovery(unittest.TestCase):
    """Real public data the scouts read (no key). Skips when offline."""

    def test_hacker_news_and_github_return_real_items(self):
        hn, gh = sources.hacker_news(5), sources.github_new_repos(5)
        if not hn and not gh:
            self.skipTest("network unavailable or rate limited")
        for item in (hn or []) + (gh or []):
            self.assertTrue(item.get("url", "").startswith("https://"))
        self.assertTrue(hn or gh)


@unittest.skipUnless(any(os.environ.get(k) for k in ("GEMINI_API_KEY", "GROQ_API_KEY", "OPENROUTER_API_KEY", "MISTRAL_API_KEY", "CEREBRAS_API_KEY", "ANTHROPIC_API_KEY")), "set any provider key to run the live model test")
class LiveModel(unittest.TestCase):
    def test_real_model_run_ends_published_or_blocked_with_a_reason_never_silently(self):
        home = Path(tempfile.mkdtemp(prefix="agency-live-"))
        env = dict(os.environ, AGENCY_DATA_ROOT=str(home))
        r = subprocess.run([sys.executable, "-m", "orchestrator.run_daily", "--backend", "auto", "--publish", "none", "--scouts", "1", "--max-cost", "2", "--force"], cwd=str(ROOT), env=env, capture_output=True, text=True, timeout=1500)
        state = j(home, "data/state.json")
        self.assertIn(state["status"], ("completed", "blocked", "failed"), r.stdout + r.stderr)
        rec = next(iter(j(home, "data/runs/%s.json" % next((home / "data/runs").glob("*[0-9].json")).stem)["record"].items()), None)
        self.assertTrue(rec)


if __name__ == "__main__":
    unittest.main(verbosity=2)
