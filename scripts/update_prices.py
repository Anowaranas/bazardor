#!/usr/bin/env python3
"""Auto-update prices.json from DAM (dam.gov.bd) homepage marquee lists.

Runs in GitHub Actions (see .github/workflows/update-prices.yml) so no
manual approval is needed: the workflow commits prices.json itself when
DAM publishes a new date. Safe by design:
- If DAM is unreachable / unparsable / item count != 35+35, exits non-zero
  and prices.json is left untouched (never writes partial data).
- If the DAM date equals the current prices.json date, does nothing.
Item order on the DAM homepage is fixed; clean names/categories/units are
mapped by position (same mapping the manual builds used).
"""
import json, re, sys, urllib.request
from datetime import datetime, timezone, timedelta
from html import unescape
from pathlib import Path

URL = "https://dam.gov.bd"
OUT = Path(__file__).resolve().parent.parent / "prices.json"

# (clean name, category, unit) in DAM homepage order (35 items)
ITEMS = [
    ("চাল গুটি স্বর্ণা (মোটা)", "চাল", "প্রতি কেজি"),
    ("চাল পাজাম/ব্রি ২৮-২৯ (মাঝারি)", "চাল", "প্রতি কেজি"),
    ("চাল জিরাশাইল/কাটারি (সরু)", "চাল", "প্রতি কেজি"),
    ("চাল ব্রি ধান ৩৪ (সুগন্ধী)", "চাল", "প্রতি কেজি"),
    ("আটা (খোলা)", "আটা-ময়দা", "প্রতি কেজি"),
    ("মসুর ডাল (মোটা)", "ডাল", "প্রতি কেজি"),
    ("মুগ ডাল (মোটা)", "ডাল", "প্রতি কেজি"),
    ("ছোলা", "ডাল", "প্রতি কেজি"),
    ("সয়াবিন তেল (খোলা)", "তেল", "প্রতি লিটার"),
    ("পাম তেল (খোলা)", "তেল", "প্রতি লিটার"),
    ("সয়াবিন তেল (১ লিটার বোতল)", "তেল", "প্রতি লিটার"),
    ("সরিষার তেল (খোলা)", "তেল", "প্রতি লিটার"),
    ("চিনি (আমদানিকৃত, সাদা খোলা)", "চিনি", "প্রতি কেজি"),
    ("পেঁয়াজ (দেশী)", "মসলা", "প্রতি কেজি"),
    ("রসুন (দেশি)", "মসলা", "প্রতি কেজি"),
    ("রসুন (চায়না)", "মসলা", "প্রতি কেজি"),
    ("আদা (আমদানীকৃত)", "মসলা", "প্রতি কেজি"),
    ("কাঁচা মরিচ", "মসলা", "প্রতি কেজি"),
    ("আলু", "সবজি", "প্রতি কেজি"),
    ("বেগুন", "সবজি", "প্রতি কেজি"),
    ("কাঁচা পেঁপে", "সবজি", "প্রতি কেজি"),
    ("মিষ্টি কুমড়া", "সবজি", "প্রতি কেজি"),
    ("লাউ", "সবজি", "প্রতিটি"),
    ("শসা", "সবজি", "প্রতি কেজি"),
    ("রুই মাছ (চাষের)", "মাছ", "প্রতি কেজি"),
    ("কাতল মাছ (চাষের)", "মাছ", "প্রতি কেজি"),
    ("পাঙ্গাস মাছ (চাষের)", "মাছ", "প্রতি কেজি"),
    ("তেলাপিয়া মাছ (চাষের)", "মাছ", "প্রতি কেজি"),
    ("ব্রয়লার মুরগি", "মাংস", "প্রতি কেজি"),
    ("কক/সোনালী মুরগি", "মাংস", "প্রতি কেজি"),
    ("সোনালী হাইব্রিড মুরগি", "মাংস", "প্রতি কেজি"),
    ("গরুর মাংস", "মাংস", "প্রতি কেজি"),
    ("ছাগলের মাংস", "মাংস", "প্রতি কেজি"),
    ("ডিম ফার্ম (সাদা/লাল)", "ডিম", "প্রতিটি"),
    ("কলা (সাগর)", "ফল", "প্রতি ৪টি"),
]
BN = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")
MONTHS = ["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই",
          "আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"]
def bn_num(n): return str(n).translate(str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯"))

def parse_list(text):
    """Parse one marquee list: 'নাম (একক) : ৫০ - ৫২ ≃ ০.০০ % | ...'"""
    out = []
    for chunk in text.split("|"):
        m = re.search(r":\s*([\d০-৯.]+)\s*-\s*([\d০-৯.]+)\s*([≃▲▼])\s*(-?[\d০-৯.]+)\s*%", chunk)
        if not m:
            continue
        mn, mx = float(m.group(1).translate(BN)), float(m.group(2).translate(BN))
        ch = float(m.group(4).translate(BN))
        if m.group(3) == "≃":
            ch = 0
        elif m.group(3) == "▼":
            ch = -abs(ch)
        else:
            ch = abs(ch)
        out.append((int(mn) if mn == int(mn) else mn,
                    int(mx) if mx == int(mx) else mx, ch))
    return out

def parse_page(html):
    text = unescape(re.sub(r"<[^>]+>", " ", html))
    text = re.sub(r"\s+", " ", text)
    heads = list(re.finditer(
        r"ঢাকা মহানগরীর আজকের \(([\d০-৯-]+)\) তারিখের বাজারদর \((খুচরা|পাইকারি)\)\s*:", text))
    if len(heads) < 2:
        raise ValueError("DAM headings not found")
    date_raw = heads[0].group(1).translate(BN)          # DD-MM-YYYY
    d, mo, y = date_raw.split("-")
    date = f"{y}-{int(mo):02d}-{int(d):02d}"
    lists = {}
    for i, h in enumerate(heads[:2]):
        end = heads[i + 1].start() if i + 1 < len(heads) else h.end() + 6000
        lists[h.group(2)] = parse_list(text[h.end():end])
    for k in ("খুচরা", "পাইকারি"):
        if len(lists.get(k, [])) != len(ITEMS):
            raise ValueError(f"{k}: {len(lists.get(k, []))} items, expected {len(ITEMS)}")
    def build(vals):
        return [{"name": n, "category": c, "unit": u, "min": mn, "max": mx, "change": ch}
                for (n, c, u), (mn, mx, ch) in zip(ITEMS, vals)]
    dhaka = timezone(timedelta(hours=6))
    return {
        "app": "bazar-dor", "version": 1, "date": date,
        "dateBn": f"{bn_num(int(d))} {MONTHS[int(mo)-1]} {bn_num(y)}",
        "market": "ঢাকা মহানগরী",
        "source": "কৃষি বিপণন অধিদপ্তর (DAM)", "sourceUrl": URL,
        "updatedAt": datetime.now(dhaka).isoformat(timespec="seconds"),
        "note": "সরকারি দৈনিক বাজারদর (খুচরা ও পাইকারি)। স্থানীয় দোকানের দামের সঙ্গে সামান্য পার্থক্য থাকতে পারে।",
        "retail": build(lists["খুচরা"]), "wholesale": build(lists["পাইকারি"]),
    }

def main():
    req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0 bazardor-auto-update"})
    try:
        html = urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "replace")
    except Exception:
        # dam.gov.bd serves an incomplete SSL chain; this is public price data
        # only (no credentials), and parse_page validates the full structure
        # before anything is written.
        import ssl
        ctx = ssl.create_default_context()
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
        html = urllib.request.urlopen(req, timeout=60, context=ctx).read().decode("utf-8", "replace")
    data = parse_page(html)
    if OUT.exists():
        cur = json.loads(OUT.read_text(encoding="utf-8"))
        if cur.get("date") == data["date"]:
            print(f"Already up to date: {data['date']}"); return
    OUT.write_text(json.dumps(data, ensure_ascii=False, sort_keys=True,
                              separators=(",", ":")), encoding="utf-8")
    print(f"Updated prices.json to {data['date']} ({data['dateBn']})")

if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print(f"FAILED, prices.json untouched: {e}", file=sys.stderr); sys.exit(1)
