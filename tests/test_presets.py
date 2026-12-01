"""Using the agents in your own project: presets, the team guide, idempotence and a safe uninstall."""
import json
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ORG = {a["id"] for a in json.loads((ROOT / "data" / "org.json").read_text())["agents"]}
PRESETS = json.loads((ROOT / "agency" / "teams.json").read_text())["presets"]
NODE = shutil.which("node")


def cli(*args):
    r = subprocess.run([NODE, "scripts/install.js", *args], cwd=str(ROOT), capture_output=True, text=True, timeout=60)
    return r.returncode, r.stdout + r.stderr


class PresetData(unittest.TestCase):
    def test_every_preset_agent_exists_and_has_no_shell(self):
        for name, p in PRESETS.items():
            self.assertTrue(p["agents"] and p["prompts"] and p["description"], name)
            for aid in p["agents"]:
                self.assertIn(aid, ORG, "%s references a missing agent %s" % (name, aid))
                self.assertNotIn("Bash", (ROOT / ".claude" / "agents" / (aid + ".md")).read_text().split("---")[1])
            self.assertTrue(any(a.endswith("-lead") for a in p["agents"]) or name in ("game", "security-review", "ai-app", "launch-growth"), name + " should have a lead")


@unittest.skipUnless(NODE, "node is required")
class InstallIntoAProject(unittest.TestCase):
    def setUp(self):
        self.proj = Path(tempfile.mkdtemp(prefix="my-app-"))
        (self.proj / "CLAUDE.md").write_text("# My notes\n")

    def test_team_install_writes_agents_and_a_guide_idempotently(self):
        rc, out = cli("--tool", "claude-code", "--team", "web-app", "--dest", str(self.proj), "--guide")
        self.assertEqual(rc, 0, out)
        agents = list((self.proj / ".claude" / "agents").glob("*.md"))
        self.assertEqual(len(agents), len(PRESETS["web-app"]["agents"]))
        guide = (self.proj / "CLAUDE.md").read_text()
        self.assertTrue(guide.startswith("# My notes"), "the user's own notes must be preserved")
        self.assertIn("fe-web-frontend-lead", guide)
        self.assertIn("do not run commands", guide)
        cli("--tool", "claude-code", "--team", "web-app", "--dest", str(self.proj), "--guide")
        self.assertEqual((self.proj / "CLAUDE.md").read_text().count("agency-agents:start"), 1, "re-running must not duplicate the guide")

    def test_uninstall_removes_only_what_was_installed_and_keeps_edits(self):
        cli("--tool", "claude-code", "--team", "game", "--dest", str(self.proj), "--guide")
        edited = self.proj / ".claude" / "agents" / "gam-level-designer.md"
        edited.write_text(edited.read_text() + "\nmy own change\n")
        rc, out = cli("--tool", "claude-code", "--team", "game", "--dest", str(self.proj), "--guide", "--uninstall")
        self.assertEqual(rc, 0, out)
        left = list((self.proj / ".claude" / "agents").glob("*.md"))
        self.assertEqual([p.name for p in left], ["gam-level-designer.md"], "an edited file must survive uninstall")
        self.assertEqual((self.proj / "CLAUDE.md").read_text().strip(), "# My notes")

    def test_other_tools_get_their_own_formats(self):
        rc, out = cli("--tool", "cursor", "--team", "api-service", "--dest", str(self.proj), "--guide")
        self.assertEqual(rc, 0, out)
        self.assertTrue(list((self.proj / ".cursor" / "rules").glob("*.mdc")))
        self.assertIn("agency-agents:start", (self.proj / "AGENTS.md").read_text())

    def test_teams_combine_and_bad_input_is_rejected(self):
        rc, out = cli("--tool", "claude-code", "--team", "web-app,security-review", "--dest", str(self.proj), "--dry-run")
        self.assertEqual(rc, 0, out)
        union = len(set(PRESETS["web-app"]["agents"]) | set(PRESETS["security-review"]["agents"]))
        self.assertIn("Would write %d files" % union, out)
        self.assertEqual(cli("--tool", "claude-code", "--team", "nope", "--dest", str(self.proj))[0], 2)
        self.assertEqual(cli("--tool", "claude-code", "--dest", str(self.proj))[0], 2, "must choose what to install")


if __name__ == "__main__":
    unittest.main()
