#!/usr/bin/env python3
"""Auto-update prices.json from DAM (dam.gov.bd) homepage marquee lists.

Runs in GitHub Actions (see .github/workflows/update-prices.yml) so no
manual approval is needed: the workflow commits prices.json itself when
DAM publishes a new date. Safe by design:
- Items are mapped to known products BY NAME (not position), so if DAM
  drops/adds an item (e.g. 34 instead of 35) prices never shift onto the
  wrong product. Unknown items are kept with category "অন্যান্য".
- Writes only if the date is valid and each list has >= MIN_ITEMS items
  with sane prices; otherwise exits non-zero, prices.json untouched.
- If the DAM date equals the current prices.json date, does nothing.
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

MIN_ITEMS = 25

# Distinctive keywords per ITEMS entry (same order) for name mapping.
# A raw DAM name matches an item when every keyword of one alternative set
# appears in it; the set with most keywords wins.
KEYWORDS = [
    [("গুটি",), ("স্বর্ণা",)], [("পাজাম",), ("পাইজাম",), ("ব্রি", "২৮"), ("ব্রি", "28")],
    [("জিরাশাইল",), ("কাটারি",)], [("সুগন্ধী",), ("ধান", "৩৪"), ("ধান", "34")],
    [("আটা",)], [("মসুর",)], [("মুগ",)], [("ছোলা",)],
    [("সয়াবিন", "খোলা")], [("পাম",)], [("সয়াবিন", "বোতল")], [("সরিষা",)],
    [("চিনি",)], [("পেঁয়াজ",)], [("রসুন", "দেশ")], [("রসুন", "চায়না"), ("রসুন", "চাইনা")],
    [("আদা",)], [("মরিচ",)], [("আলু",)], [("বেগুন",)], [("পেঁপে",)],
    [("কুমড়া",)], [("লাউ",)], [("শসা",)], [("রুই",)], [("কাতল",)],
    [("পাঙ্গাস",)], [("তেলাপিয়া",)], [("ব্রয়লার",)],
    [("কক",), ("সোনালী",)], [("হাইব্রিড",)], [("গরু",)], [("ছাগল",)],
    [("ডিম",)], [("কলা",)],
]
# সোনালী হাইব্রিড must not match plain কক/সোনালী: handled by keyword count
# (হাইব্রিড set) + explicit guard in match_item.

def _norm(s):
    s = s.translate(BN)
    s = s.replace("দেশী", "দেশি").replace("আমদানীকৃত", "আমদানিকৃত")
    return re.sub(r"\s+", " ", s).strip(" :-–—|")

def match_item(raw_name):
    """Return ITEMS index for a raw DAM name, or None."""
    name = _norm(raw_name)
    best, best_score = None, 0
    for i, alternatives in enumerate(KEYWORDS):
        for kws in alternatives:
            if all(_norm(k) in name for k in kws):
                score = sum(len(k) for k in kws)
                if i == 29 and "হাইব্রিড" in name:
                    continue  # that's item 30, not কক/সোনালী
                if i == 8 and "বোতল" in name:
                    continue  # bottled, not loose
                if score > best_score:
                    best, best_score = i, score
    return best

def _unit_from(raw_name):
    n = _norm(raw_name)
    if "লিটার" in n: return "প্রতি লিটার"
    if "হালি" in n: return "প্রতি হালি"
    if "ডজন" in n: return "প্রতি ডজন"
    if "কেজি" in n: return "প্রতি কেজি"
    if "প্রতিটি" in n or "(টি" in n: return "প্রতিটি"
    return "প্রতি কেজি"

def parse_list(text):
    """Parse one marquee list: 'নাম (একক) : ৫০ - ৫২ ≃ ০.০০ % | ...'
    Also accepts a single price (no range). Returns [(raw_name, min, max, change)]."""
    out = []
    for chunk in text.split("|"):
        m = re.search(r":\s*([\d০-৯.]+)(?:\s*[-–—]\s*([\d০-৯.]+))?\s*([≃▲▼])?\s*(-?[\d০-৯.]+)?\s*%", chunk)
        if not m:
            if chunk.strip():
                print(f"  WARN unparsed chunk: {chunk.strip()[:80]!r}", file=sys.stderr)
            continue
        raw_name = _norm(chunk[:m.start()])
        # first chunk may carry heading leftovers; keep text after last ':'/'।'
        raw_name = re.split(r"[:।]", raw_name)[-1].strip()
        mn = float(m.group(1).translate(BN))
        mx = float(m.group(2).translate(BN)) if m.group(2) else mn
        ch = float(m.group(4).translate(BN)) if m.group(4) else 0.0
        if m.group(3) == "≃" or not m.group(3):
            ch = 0 if m.group(3) == "≃" else ch
        elif m.group(3) == "▼":
            ch = -abs(ch)
        else:
            ch = abs(ch)
        if mn <= 0 or mx <= 0:
            print(f"  WARN bad price skipped: {raw_name!r} {mn}-{mx}", file=sys.stderr)
            continue
        if mn > mx:
            mn, mx = mx, mn
        out.append((raw_name,
                    int(mn) if mn == int(mn) else mn,
                    int(mx) if mx == int(mx) else mx, ch))
    return out

def build_list(parsed, label):
    """Map parsed (raw_name, min, max, change) to prices.json items by name."""
    print(f"{label}: {len(parsed)} items parsed: "
          + ", ".join(p[0] or "?" for p in parsed))
    by_index, unknown = {}, []
    for raw_name, mn, mx, ch in parsed:
        idx = match_item(raw_name) if raw_name else None
        if idx is not None and idx not in by_index:
            n, c, u = ITEMS[idx]
            by_index[idx] = {"name": n, "category": c, "unit": u,
                             "min": mn, "max": mx, "change": ch}
        elif idx is not None:
            print(f"  WARN duplicate for {ITEMS[idx][0]!r} ({raw_name!r}), kept first",
                  file=sys.stderr)
        elif raw_name:
            clean = re.sub(r"\s*\([^)]*(কেজি|লিটার|টি|হালি|ডজন)[^)]*\)\s*$", "", raw_name).strip()
            print(f"  WARN unknown item kept as-is: {raw_name!r}", file=sys.stderr)
            unknown.append({"name": clean or raw_name, "category": "অন্যান্য",
                            "unit": _unit_from(raw_name),
                            "min": mn, "max": mx, "change": ch})
        else:
            print("  WARN nameless item skipped", file=sys.stderr)
    missing = [ITEMS[i][0] for i in range(len(ITEMS)) if i not in by_index]
    if missing:
        print(f"  WARN {label} missing {len(missing)} known items: {', '.join(missing)}",
              file=sys.stderr)
    items = [by_index[i] for i in sorted(by_index)] + unknown
    if len(items) < MIN_ITEMS:
        raise ValueError(f"{label}: only {len(items)} usable items, need >= {MIN_ITEMS}")
    return items

def parse_page(html):
    text = unescape(re.sub(r"<[^>]+>", " ", html))
    text = re.sub(r"\s+", " ", text)
    heads = list(re.finditer(
        r"ঢাকা মহানগরীর আজকের \(([\d০-৯-]+)\) তারিখের বাজারদর \((খুচরা|পাইকারি)\)\s*:", text))
    if len(heads) < 2:
        raise ValueError("DAM headings not found")
    date_raw = heads[0].group(1).translate(BN)          # DD-MM-YYYY
    d, mo, y = date_raw.split("-")
    datetime(int(y), int(mo), int(d))                   # raises if invalid date
    date = f"{y}-{int(mo):02d}-{int(d):02d}"
    lists = {}
    for i, h in enumerate(heads[:2]):
        end = heads[i + 1].start() if i + 1 < len(heads) else h.end() + 12000
        lists[h.group(2)] = parse_list(text[h.end():end])
    for k in ("খুচরা", "পাইকারি"):
        if k not in lists:
            raise ValueError(f"{k} list not found")
    dhaka = timezone(timedelta(hours=6))
    return {
        "app": "bazar-dor", "version": 1, "date": date,
        "dateBn": f"{bn_num(int(d))} {MONTHS[int(mo)-1]} {bn_num(y)}",
        "market": "ঢাকা মহানগরী",
        "source": "কৃষি বিপণন অধিদপ্তর (DAM)", "sourceUrl": URL,
        "updatedAt": datetime.now(dhaka).isoformat(timespec="seconds"),
        "note": "সরকারি দৈনিক বাজারদর (খুচরা ও পাইকারি)। স্থানীয় দোকানের দামের সঙ্গে সামান্য পার্থক্য থাকতে পারে।",
        "retail": build_list(lists["খুচরা"], "খুচরা"),
        "wholesale": build_list(lists["পাইকারি"], "পাইকারি"),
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
