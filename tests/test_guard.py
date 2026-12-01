import os, sys, tempfile, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from orchestrator import secrets_guard as g, verify, llm

# Fake credentials are assembled at runtime so this file itself stays clean.
FAKE_ANT = "sk-" + "ant-" + "A1b2C3d4E5f6G7h8I9j0K1l2"
FAKE_GH = "gh" + "p_" + "a" * 36
FAKE_AWS = "AKIA" + "ABCDEFGHIJKLMNOP"

class Guard(unittest.TestCase):
    def test_detects(self):
        for s in (FAKE_ANT, FAKE_GH, FAKE_AWS, "-----BEGIN " + "PRIVATE KEY-----"):
            self.assertTrue(list(g.scan_text("x = '%s'" % s)), s[:6])
    def test_clean(self):
        self.assertFalse(list(g.scan_text("api_key = 'YOUR_API_KEY_HERE_REPLACE_ME_xxxxxxxx'")))
        self.assertFalse(list(g.scan_text("hello world")))
    def test_redact(self):
        self.assertNotIn("A1b2C3d4", g.redact("key " + FAKE_ANT))
    def test_env_value_redacted(self):
        os.environ["MY_SECRET_TOKEN"] = "zz-live-value-12345"
        try:
            self.assertEqual(g.redact("v=zz-live-value-12345"), "v=[REDACTED]")
        finally:
            del os.environ["MY_SECRET_TOKEN"]
    def test_sensitive_filenames(self):
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / ".env").write_text("A=1")
            (Path(d) / ".env.example").write_text("A=")
            f = g.scan_tree(Path(d))
            self.assertEqual([x[2] for x in f], ["sensitive-filename"])
    def test_findings_never_contain_value(self):
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / "a.txt").write_text("k=" + FAKE_ANT)
            self.assertNotIn("A1b2C3", repr(g.scan_tree(Path(d))))

class Agents(unittest.TestCase):
    def test_no_bash_tool(self):
        with self.assertRaises(llm.LLMError):
            llm.run_agent("ceo", "x", "p", tools=["Bash(npm:*)"], cwd=tempfile.mkdtemp(), backend="mock")
    def test_unknown_agent(self):
        with self.assertRaises(llm.LLMError):
            llm.agent_prompt("../../etc/passwd")
    def test_scrubbed_env_has_no_secrets(self):
        os.environ["ANTHROPIC_API_KEY"] = "sk-test-not-real-1234567890"
        try:
            self.assertNotIn("ANTHROPIC_API_KEY", verify.scrubbed_env())
        finally:
            del os.environ["ANTHROPIC_API_KEY"]
    def test_gate(self):
        self.assertFalse(verify.gate([{"severity": "high"}])[0])
        self.assertTrue(verify.gate([{"severity": "low"}])[0])
    def test_extract_json(self):
        self.assertEqual(llm.extract_json('x ```json\n{"a":1}\n``` y'), {"a": 1})

if __name__ == "__main__":
    unittest.main()
