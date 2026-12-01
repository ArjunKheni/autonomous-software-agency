import json, os, sys, tempfile, threading, unittest
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from orchestrator import llm, providers, fileproto

class H(BaseHTTPRequestHandler):
    mode = "ok"
    def log_message(self, *a): pass
    def do_POST(self):
        self.rfile.read(int(self.headers.get("Content-Length", 0)))
        if self.mode == "quota":
            self.send_response(429); self.send_header("Content-Type", "application/json"); self.end_headers()
            self.wfile.write(b'{"error":{"message":"You exceeded your current quota (daily limit)"}}'); return
        body = json.dumps({"choices": [{"message": {"content": "Done.\n<file path=\"hello.txt\">\nhi from fallback\n</file>"}, "finish_reason": "stop"}], "usage": {"prompt_tokens": 5, "completion_tokens": 7}})
        self.send_response(200); self.send_header("Content-Type", "application/json"); self.end_headers(); self.wfile.write(body.encode())

def serve(mode):
    h = type("H2", (H,), {"mode": mode}); s = HTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start(); return s

class Failover(unittest.TestCase):
    def setUp(self):
        self.a, self.b = serve("quota"), serve("ok")
        self.env = dict(os.environ)
        for k in list(os.environ):
            if k.endswith("_API_KEY") or k in ("GITHUB_MODELS_TOKEN", "CLAUDE_CODE_OAUTH_TOKEN"): del os.environ[k]
        os.environ.update(GEMINI_API_KEY="k1", GROQ_API_KEY="k2",
            AGENCY_BASE_URL_GEMINI="http://127.0.0.1:%d" % self.a.server_port, AGENCY_BASE_URL_GROQ="http://127.0.0.1:%d" % self.b.server_port,
            AGENCY_PROVIDER_ORDER="gemini,groq")
        llm.router = providers.Router()
        self.events = []; llm.router.on_event = self.events.append
    def tearDown(self):
        os.environ.clear(); os.environ.update(self.env); self.a.shutdown(); self.b.shutdown()
    def test_switches_when_quota_exhausted_and_applies_files(self):
        d = Path(tempfile.mkdtemp())
        text, cost = llm.run_agent("fe-react-engineer", "build", "make a file", tools=["Read", "Write"], cwd=d, backend="auto")
        self.assertEqual((d / "hello.txt").read_text().strip(), "hi from fallback")
        self.assertEqual(llm.router.stats["gemini"]["status"], "exhausted")
        self.assertEqual(llm.router.active, "groq")
        self.assertEqual(cost, 0.0)
        self.assertTrue(any("next provider" in e for e in self.events))
    def test_exhausted_provider_not_retried(self):
        d = Path(tempfile.mkdtemp())
        llm.run_agent("fe-react-engineer", "build", "x", tools=["Write"], cwd=d, backend="auto")
        llm.run_agent("fe-react-engineer", "build", "y", tools=["Write"], cwd=d, backend="auto")
        self.assertEqual(llm.router.stats["gemini"]["calls"], 0)
        self.assertEqual(llm.router.stats["groq"]["calls"], 2)
    def test_no_provider_message(self):
        for k in ("GEMINI_API_KEY", "GROQ_API_KEY"): del os.environ[k]
        os.environ["AGENCY_BASE_URL_OLLAMA"] = "http://127.0.0.1:9"
        llm.router = providers.Router()
        with self.assertRaises(llm.LLMError) as c:
            llm.run_agent("ceo", "decide", "x", tools=["Read"], cwd=tempfile.mkdtemp(), backend="auto")
        self.assertIn("free key", str(c.exception))
    def test_snapshot_has_no_keys(self):
        self.assertNotIn("k1", json.dumps(llm.router.snapshot()))

class Proto(unittest.TestCase):
    def test_path_traversal_and_secrets_rejected(self):
        d = Path(tempfile.mkdtemp())
        fake = "sk-" + "ant-" + "A1b2C3d4E5f6G7h8I9j0K1l2"
        w, r = fileproto.apply(d, '<file path="../evil.txt">x</file><file path=".env">A=1</file><file path="/etc/x">x</file><file path="ok/a.txt">fine</file><file path="b.txt">k=%s</file>' % fake)
        self.assertEqual(w, ["ok/a.txt"]); self.assertEqual(len(r), 4)

if __name__ == "__main__":
    unittest.main()
