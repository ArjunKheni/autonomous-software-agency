import sys, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import skills
from skills import core

class Library(unittest.TestCase):
    def test_every_skill_selftests_clean(self):
        skills.load_all()
        passed, skipped, fails = core.selftest()
        self.assertEqual(fails, [])
        self.assertGreaterEqual(passed + skipped, 2000)
    def test_every_skill_has_tests_and_metadata(self):
        for s in skills.load_all().values():
            self.assertTrue(s.tests and s.title and s.description, s.id)
    def test_registry_rejects_untested_skill(self):
        with self.assertRaises(AssertionError):
            core.skill("zz-untested", "x", "t", "d", lambda t, a: "", [])
    def test_index_is_current(self):
        import json
        idx = json.loads((Path(__file__).resolve().parent.parent / "skills" / "index.json").read_text())
        self.assertEqual(idx["total"], len(skills.load_all()))
if __name__ == "__main__":
    unittest.main()
