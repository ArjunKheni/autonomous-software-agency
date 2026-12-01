import sys, tempfile, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from orchestrator import design

class Design(unittest.TestCase):
    def test_all_formulas_pass_aa(self):
        self.assertEqual([b for f in design.load() for b in design.check_contrast(f)], [])
    def test_select_by_category(self):
        self.assertEqual(design.select({"category": "developer-tools", "name": "x", "pitch": "y"})[0]["best_for"].count("developer-tools"), 1)
        self.assertEqual(design.select({"category": "games", "name": "Arcade", "pitch": "puzzle game"})[0]["id"], "juicy-arcade")
    def test_audit_catches_problems(self):
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / "index.html").write_text("<html><body><img src=a.png></body></html>")
            titles = [x["title"] for x in design.audit_project(Path(d))]
            self.assertTrue(any("viewport" in t for t in titles) and any("alt" in t for t in titles))
    def test_no_brand_assets(self):
        blob = (Path(design.ROOT) / "design" / "formulas.json").read_text().lower()
        self.assertNotIn("<svg", blob)
        self.assertNotIn("logo.png", blob)
if __name__ == "__main__":
    unittest.main()
