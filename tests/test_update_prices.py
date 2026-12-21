import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
import update_prices as up  # noqa: E402


class TestUpdatePrices(unittest.TestCase):
    def test_previously_broken_dam_names_map_correctly(self):
        cases = {
            "চাল স্বর্না-মোটা": "চাল গুটি স্বর্ণা (মোটা)",
            "সয়াবিন-খোলা": "সয়াবিন তেল (খোলা)",
            "সয়াবিন - 1 লিটার বোতল": "সয়াবিন তেল (১ লিটার বোতল)",
            "পেঁয়াজ - দেশি": "পেঁয়াজ (দেশী)",
            "পেঁয়াজ - মুড়িকাঁটা": "পেঁয়াজ (মুড়িকাঁটা)",
            "মসলা - রসুন - চায়না": "রসুন (চায়না)",
            "সবজি মিষ্টি কুমড়া": "মিষ্টি কুমড়া",
            "মাছ - তেলাপিয়া(চাষের)": "তেলাপিয়া মাছ (চাষের)",
            "মোরগ/মুরগী - ব্রয়লার": "ব্রয়লার মুরগি",
        }
        for raw, expected in cases.items():
            with self.subTest(raw=raw):
                idx = up.match_item(raw)
                self.assertIsNotNone(idx, f"Failed to match {raw!r}")
                self.assertEqual(up.ITEMS[idx][0], expected)

    def test_exclusion_guards(self):
        self.assertEqual(
            up.ITEMS[up.match_item("সোনালী হাইব্রিড মুরগী")][0],
            "সোনালী হাইব্রিড মুরগি",
        )
        self.assertEqual(
            up.ITEMS[up.match_item("কক/সোনালী মুরগি")][0],
            "কক/সোনালী মুরগি",
        )
        self.assertEqual(
            up.ITEMS[up.match_item("সয়াবিন (খোলা)")][0],
            "সয়াবিন তেল (খোলা)",
        )
        self.assertEqual(
            up.ITEMS[up.match_item("সয়াবিন (১ লিটার বোতল)")][0],
            "সয়াবিন তেল (১ লিটার বোতল)",
        )
        self.assertEqual(
            up.ITEMS[up.match_item("পেঁয়াজ (দেশি)")][0],
            "পেঁয়াজ (দেশী)",
        )
        self.assertEqual(
            up.ITEMS[up.match_item("পেঁয়াজ (মুড়িকাঁটা)")][0],
            "পেঁয়াজ (মুড়িকাঁটা)",
        )

    def test_parse_list_handles_arrows_single_and_swapped(self):
        text = (
            "আলু (কেজি) : ৩০ - ২৫ ▼ ৫.০০ % | "
            "সয়াবিন - 1 লিটার বোতল (লিটার) : ২০৭ ≃ ০.০০ % | "
            "কাঁচা মরিচ (কেজি) : ৬০ - ১২০ ▲ ৪.৫০ % | "
            "খারাপ এন্ট্রি : ০ - ০ ≃ ০ %"
        )
        parsed = up.parse_list(text)
        self.assertEqual(len(parsed), 3)
        self.assertEqual(parsed[0][1:], (25, 30, -5.0))
        self.assertEqual(parsed[1][1:], (207, 207, 0))
        self.assertEqual(parsed[2][1:], (60, 120, 4.5))

    def test_parse_page_end_to_end(self):
        sample_names = [
            "চাল স্বর্না-মোটা", "চাল পাজাম", "চাল জিরাশাইল", "ব্রি ধান ৩৪ সুগন্ধি",
            "আটা খোলা", "মসুর ডাল", "মুগ ডাল", "ছোলা",
            "সয়াবিন-খোলা", "পাম তেল", "সয়াবিন - 1 লিটার বোতল", "সরিষার তেল",
            "চিনি খোলা", "পেঁয়াজ - দেশি", "পেঁয়াজ - মুড়িকাঁটা", "রসুন - দেশি",
            "মসলা - রসুন - চায়না", "আদা আমদানিকৃত", "কাঁচা মরিচ",
            "আলু", "বেগুন", "কাঁচা পেঁপে", "সবজি মিষ্টি কুমড়া", "লাউ", "শসা",
            "রুই", "কাতল", "পাঙ্গাস", "মাছ - তেলাপিয়া(চাষের)",
            "মোরগ/মুরগী - ব্রয়লার", "কক মুরগী", "সোনালী হাইব্রিড",
            "গরুর মাংস", "ছাগলের মাংস", "ডিম ফার্ম", "কলা সাগর",
        ]
        entries = " | ".join(f"{name} (কেজি) : ৫০ - ৫৫ ≃ ০.০০ %" for name in sample_names)
        html = (
            f"<div>ঢাকা মহানগরীর আজকের (২১-১২-২০২৬) তারিখের বাজারদর (খুচরা): {entries}</div>"
            f"<div>ঢাকা মহানগরীর আজকের (২১-১২-২০২৬) তারিখের বাজারদর (পাইকারি): {entries}</div>"
        )
        data = up.parse_page(html)
        self.assertEqual(data["date"], "2026-12-21")
        self.assertEqual(data["dateBn"], "২১ ডিসেম্বর ২০২৬")
        self.assertEqual(len(data["retail"]), len(sample_names))
        self.assertEqual(len(data["wholesale"]), len(sample_names))
        self.assertEqual(
            [it["name"] for it in data["retail"] if it["category"] == "অন্যান্য"],
            [],
        )

    def test_write_history_and_index(self):
        with tempfile.TemporaryDirectory() as tmp:
            hdir = Path(tmp)
            up.write_history({"date": "2026-12-20", "retail": []}, hdir)
            up.write_history({"date": "2026-12-21", "retail": []}, hdir)
            idx = json.loads((hdir / "index.json").read_text(encoding="utf-8"))
            self.assertEqual(idx["dates"], ["2026-12-20", "2026-12-21"])
            self.assertEqual(idx["latest"], "2026-12-21")
            self.assertTrue((hdir / "2026-12-20.json").exists())
            self.assertTrue((hdir / "2026-12-21.json").exists())

    def test_fetch_html_retries_on_timeout(self):
        from unittest import mock

        resp = mock.MagicMock()
        resp.read.return_value = "<html>ok</html>".encode("utf-8")
        sleeps = []
        with mock.patch.object(
            up.urllib.request,
            "urlopen",
            side_effect=[TimeoutError("slow"), resp],
        ) as m_open:
            html = up.fetch_html("https://dam.gov.bd", attempts=3, timeout=10, sleep_fn=sleeps.append)
        self.assertEqual(html, "<html>ok</html>")
        self.assertEqual(m_open.call_count, 2)
        self.assertEqual(sleeps, [2])


if __name__ == "__main__":
    unittest.main()
