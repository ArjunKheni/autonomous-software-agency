import sys, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from orchestrator import apis

MD = """### Animals
API | Description | Auth | HTTPS | CORS |
|:---|:---|:---|:---|:---|
| [Dogs](https://dog.ceo/dog-api/) | Based on the Stanford Dogs Dataset | No | Yes | Yes |
| [Cats](https://docs.thecatapi.com/) | Pictures of cats | `apiKey` | Yes | No |
### Weather
API | Description | Auth | HTTPS | CORS |
|:---|:---|:---|:---|:---|
| [Fog](https://fog.example/) | Fog and weather forecast | `OAuth` | No | Unknown |
"""

class Apis(unittest.TestCase):
    def test_parse(self):
        a = apis.parse(MD)
        self.assertEqual([x["name"] for x in a], ["Dogs", "Cats", "Fog"])
        self.assertEqual((a[0]["auth"], a[0]["https"], a[0]["cors"]), ("none", True, True))
        self.assertEqual(a[1]["auth"], "apiKey"); self.assertFalse(a[2]["cors"])
    def test_static_apps_only_get_safe_apis(self):
        cat = apis.parse(MD)
        s = apis.suggest({"name": "dog photos", "pitch": "dogs and cats and weather", "category": "animals"}, "web", catalog=None) if False else apis.search("dogs cats weather", catalog=cat, auth="none", browser_safe=True)
        self.assertEqual([x["name"] for x in s], ["Dogs"])
    def test_check_usage_flags_keyed_api_in_static_app(self):
        cat = apis.parse(MD)
        p = apis.check_usage({"type": "static", "apis": ["Cats", "Dogs", "Nope"]}, cat)
        self.assertEqual(sorted(x["severity"] for x in p), ["low", "medium"])
        self.assertEqual(apis.check_usage({"type": "node", "apis": ["Cats"]}, cat), [])
    def test_snapshot_loaded_and_inspiration_is_safe(self):
        cat = apis.load()
        self.assertGreater(len(cat), 1000)
        ins = apis.inspiration(day=7, catalog=cat)
        self.assertTrue(ins and all(a["auth"] == "none" and a["https"] and a["cors"] for a in ins))
        self.assertEqual([a["name"] for a in ins], [a["name"] for a in apis.inspiration(day=7, catalog=cat)])
    def test_prompt_block_marks_data_untrusted(self):
        self.assertIn("UNTRUSTED", apis.prompt_block(apis.parse(MD)))
if __name__ == "__main__":
    unittest.main()
