#!/usr/bin/env python3
"""Auto-update prices.json (and history snapshots) from DAM (dam.gov.bd).

Runs in GitHub Actions (see .github/workflows/update-prices.yml) so no
manual approval is needed: the workflow commits prices.json and history/
itself when DAM publishes a new date. Safe by design:
- Items are mapped to known products BY NAME (not position), with full
  Unicode NFC normalization (so precomposed য়/ড় match decomposed য+়/ড+়)
  and name-based exclusion guards instead of fragile numeric indices.
- Writes only if the date is valid and each list has >= MIN_ITEMS items
  with sane prices; otherwise exits non-zero, leaving existing data intact.
- If the DAM date equals the current prices.json date, does nothing.
"""
import json
import re
import ssl
import sys
import unicodedata
import urllib.request
from datetime import datetime, timedelta, timezone
from html import unescape
from pathlib import Path

URL = "https://dam.gov.bd"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "prices.json"
HISTORY_DIR = ROOT / "history"
CA_BUNDLE = Path(__file__).resolve().parent / "dam_ca.pem"

# (clean name, category, unit, keyword alternatives, exclude keywords)
# A raw DAM name matches when every keyword of one alternative tuple appears
# in the normalized text and none of the exclude keywords appear.
ITEM_SPECS = [
    ("চাল গুটি স্বর্ণা (মোটা)", "চাল", "প্রতি কেজি",
     [("গুটি",), ("স্বর্ণা",), ("স্বর্না",)], ()),
    ("চাল পাজাম/ব্রি ২৮-২৯ (মাঝারি)", "চাল", "প্রতি কেজি",
     [("পাজাম",), ("পাইজাম",), ("ব্রি", "28"), ("ব্রি", "29")], ()),
    ("চাল জিরাশাইল/কাটারি (সরু)", "চাল", "প্রতি কেজি",
     [("জিরাশাইল",), ("কাটারি",)], ()),
    ("চাল ব্রি ধান ৩৪ (সুগন্ধী)", "চাল", "প্রতি কেজি",
     [("সুগন্ধী",), ("সুগন্ধি",), ("ধান", "34")], ()),
    ("আটা (খোলা)", "আটা-ময়দা", "প্রতি কেজি",
     [("আটা",)], ()),
    ("মসুর ডাল (মোটা)", "ডাল", "প্রতি কেজি",
     [("মসুর",)], ()),
    ("মুগ ডাল (মোটা)", "ডাল", "প্রতি কেজি",
     [("মুগ",)], ()),
    ("ছোলা", "ডাল", "প্রতি কেজি",
     [("ছোলা",)], ()),
    ("সয়াবিন তেল (খোলা)", "তেল", "প্রতি লিটার",
     [("সয়াবিন", "খোলা")], ("বোতল",)),
    ("পাম তেল (খোলা)", "তেল", "প্রতি লিটার",
     [("পাম",)], ()),
    ("সয়াবিন তেল (১ লিটার বোতল)", "তেল", "প্রতি লিটার",
     [("সয়াবিন", "বোতল")], ()),
    ("সরিষার তেল (খোলা)", "তেল", "প্রতি লিটার",
     [("সরিষা",)], ()),
    ("চিনি (আমদানিকৃত, সাদা খোলা)", "চিনি", "প্রতি কেজি",
     [("চিনি",)], ()),
    ("পেঁয়াজ (দেশী)", "মসলা", "প্রতি কেজি",
     [("পেঁয়াজ", "দেশি"), ("পেঁয়াজ",)], ("মুড়িকাঁটা", "আমদানি")),
    ("পেঁয়াজ (মুড়িকাঁটা)", "মসলা", "প্রতি কেজি",
     [("পেঁয়াজ", "মুড়িকাঁটা"), ("মুড়িকাঁটা",)], ()),
    ("রসুন (দেশি)", "মসলা", "প্রতি কেজি",
     [("রসুন", "দেশি")], ()),
    ("রসুন (চায়না)", "মসলা", "প্রতি কেজি",
     [("রসুন", "চায়না"), ("রসুন", "চাইনা")], ()),
    ("আদা (আমদানীকৃত)", "মসলা", "প্রতি কেজি",
     [("আদা",)], ()),
    ("কাঁচা মরিচ", "মসলা", "প্রতি কেজি",
     [("মরিচ",)], ()),
    ("আলু", "সবজি", "প্রতি কেজি",
     [("আলু",)], ()),
    ("বেগুন", "সবজি", "প্রতি কেজি",
     [("বেগুন",)], ()),
    ("কাঁচা পেঁপে", "সবজি", "প্রতি কেজি",
     [("পেঁপে",)], ()),
    ("মিষ্টি কুমড়া", "সবজি", "প্রতি কেজি",
     [("কুমড়া",)], ()),
    ("লাউ", "সবজি", "প্রতিটি",
     [("লাউ",)], ()),
    ("শসা", "সবজি", "প্রতি কেজি",
     [("শসা",)], ()),
    ("রুই মাছ (চাষের)", "মাছ", "প্রতি কেজি",
     [("রুই",)], ()),
    ("কাতল মাছ (চাষের)", "মাছ", "প্রতি কেজি",
     [("কাতল",)], ()),
    ("পাঙ্গাস মাছ (চাষের)", "মাছ", "প্রতি কেজি",
     [("পাঙ্গাস",), ("পাংগাস",)], ()),
    ("তেলাপিয়া মাছ (চাষের)", "মাছ", "প্রতি কেজি",
     [("তেলাপিয়া",)], ()),
    ("ব্রয়লার মুরগি", "মাংস", "প্রতি কেজি",
     [("ব্রয়লার",)], ()),
    ("কক/সোনালী মুরগি", "মাংস", "প্রতি কেজি",
     [("কক",), ("সোনালী",), ("সোনালি",)], ("হাইব্রিড",)),
    ("সোনালী হাইব্রিড মুরগি", "মাংস", "প্রতি কেজি",
     [("হাইব্রিড",)], ()),
    ("গরুর মাংস", "মাংস", "প্রতি কেজি",
     [("গরু",)], ()),
    ("ছাগলের মাংস", "মাংস", "প্রতি কেজি",
     [("ছাগল",), ("খাসি",)], ()),
    ("ডিম ফার্ম (সাদা/লাল)", "ডিম", "প্রতিটি",
     [("ডিম",)], ()),
    ("কলা (সাগর)", "ফল", "প্রতি ৪টি",
     [("কলা",)], ()),
]

# Backward-compatible view for any external imports.
ITEMS = [(name, cat, unit) for name, cat, unit, _, _ in ITEM_SPECS]

BN = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")
MONTHS = [
    "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
    "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর",
]
MIN_ITEMS = 25


def bn_num(n):
    return str(n).translate(str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯"))


def _norm(s):
    # NFC decomposes precomposed Bengali nukta letters (e.g. U+09DF য় -> য+়)
    # and unifies spelling variants consistently across DAM and ITEM_SPECS.
    s = unicodedata.normalize("NFC", s).translate(BN)
    s = (
        s.replace("দেশী", "দেশি")
        .replace("আমদানীকৃত", "আমদানিকৃত")
        .replace("মুরগী", "মুরগি")
        .replace("স্বর্না", "স্বর্ণা")
        .replace("সোনালি", "সোনালী")
    )
    return re.sub(r"\s+", " ", s).strip(" :-–—|")


def match_item(raw_name):
    """Return ITEM_SPECS index for a raw DAM name, or None."""
    name = _norm(raw_name)
    best, best_score = None, 0
    for i, (_, _, _, alternatives, excludes) in enumerate(ITEM_SPECS):
        if any(_norm(ex) in name for ex in excludes):
            continue
        for kws in alternatives:
            norm_kws = [_norm(k) for k in kws]
            if all(k in name for k in norm_kws):
                score = sum(len(k) for k in norm_kws)
                if score > best_score:
                    best, best_score = i, score
    return best


def _unit_from(raw_name):
    n = _norm(raw_name)
    if "লিটার" in n:
        return "প্রতি লিটার"
    if "হালি" in n:
        return "প্রতি হালি"
    if "ডজন" in n:
        return "প্রতি ডজন"
    if "কেজি" in n:
        return "প্রতি কেজি"
    if "প্রতিটি" in n or "(টি" in n:
        return "প্রতিটি"
    return "প্রতি কেজি"


def parse_list(text):
    """Parse one marquee list: 'নাম (একক) : ৫০ - ৫২ ≃ ০.০০ % | ...'
    Also accepts a single price (no range). Returns [(raw_name, min, max, change)]."""
    out = []
    for chunk in text.split("|"):
        m = re.search(
            r":\s*([\d০-৯.]+)(?:\s*[-–—]\s*([\d০-৯.]+))?\s*([≃▲▼])?\s*(-?[\d০-৯.]+)?\s*%",
            chunk,
        )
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
        out.append((
            raw_name,
            int(mn) if mn == int(mn) else mn,
            int(mx) if mx == int(mx) else mx,
            ch,
        ))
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
            by_index[idx] = {
                "name": n, "category": c, "unit": u,
                "min": mn, "max": mx, "change": ch,
            }
        elif idx is not None:
            print(
                f"  WARN duplicate for {ITEMS[idx][0]!r} ({raw_name!r}), kept first",
                file=sys.stderr,
            )
        elif raw_name:
            clean = re.sub(
                r"\s*\([^)]*(কেজি|লিটার|টি|হালি|ডজন)[^)]*\)\s*$", "", raw_name
            ).strip()
            print(f"  WARN unknown item kept as-is: {raw_name!r}", file=sys.stderr)
            unknown.append({
                "name": clean or raw_name, "category": "অন্যান্য",
                "unit": _unit_from(raw_name),
                "min": mn, "max": mx, "change": ch,
            })
        else:
            print("  WARN nameless item skipped", file=sys.stderr)
    missing = [ITEMS[i][0] for i in range(len(ITEMS)) if i not in by_index]
    if missing:
        print(
            f"  WARN {label} missing {len(missing)} known items: {', '.join(missing)}",
            file=sys.stderr,
        )
    items = [by_index[i] for i in sorted(by_index)] + unknown
    if len(items) < MIN_ITEMS:
        raise ValueError(f"{label}: only {len(items)} usable items, need >= {MIN_ITEMS}")
    return items


def parse_page(html):
    text = unescape(re.sub(r"<[^>]+>", " ", html))
    text = re.sub(r"\s+", " ", text)
    heads = list(re.finditer(
        r"ঢাকা মহানগরীর আজকের \(([\d০-৯-]+)\) তারিখের বাজারদর \((খুচরা|পাইকারি)\)\s*:",
        text,
    ))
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


def write_history(data, history_dir=HISTORY_DIR):
    """Save dated snapshot and refresh history/index.json."""
    history_dir.mkdir(parents=True, exist_ok=True)
    snap_path = history_dir / f"{data['date']}.json"
    snap_path.write_text(
        json.dumps(data, ensure_ascii=False, sort_keys=True, separators=(",", ":")),
        encoding="utf-8",
    )
    dates = sorted(
        p.stem for p in history_dir.glob("*.json")
        if re.fullmatch(r"\d{4}-\d{2}-\d{2}", p.stem)
    )
    index_path = history_dir / "index.json"
    index_path.write_text(
        json.dumps({"dates": dates, "latest": dates[-1] if dates else None},
                   ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    return snap_path


def fetch_html(url=URL, attempts=6, timeout=20, sleep_fn=None):
    """Fetch DAM page with resilient retries.

    DAM intermittently times out from GitHub runners (e.g. 2027-01-01
    14:23 Dhaka run failed after ~2 min while the site answered in ~3s
    minutes later), so retry more times with shorter per-try timeouts,
    capped backoff, and alternate DAM hosts before giving up.
    """
    import time

    if sleep_fn is None:
        sleep_fn = time.sleep
    urls = [url]
    for alt in ("https://www.dam.gov.bd", "http://dam.gov.bd"):
        if alt not in urls:
            urls.append(alt)
    last_err = None
    ssl_ctx = None
    for attempt in range(1, attempts + 1):
        try_url = urls[(attempt - 1) % len(urls)]
        req = urllib.request.Request(
            try_url, headers={"User-Agent": "Mozilla/5.0 bazardor-auto-update"}
        )
        try:
            return urllib.request.urlopen(
                req, timeout=timeout, context=ssl_ctx
            ).read().decode("utf-8", "replace")
        except Exception as exc:
            last_err = exc
            if ssl_ctx is None and (
                isinstance(exc, ssl.SSLError)
                or isinstance(getattr(exc, "reason", None), ssl.SSLError)
                or "CERTIFICATE_VERIFY_FAILED" in str(exc)
            ):
                if CA_BUNDLE.exists():
                    print(f"  WARN default TLS failed ({exc}); switching to {CA_BUNDLE.name}", file=sys.stderr)
                    ssl_ctx = ssl.create_default_context(cafile=str(CA_BUNDLE))
                else:
                    print(
                        f"  WARN default TLS failed ({exc}) and no scripts/dam_ca.pem found; "
                        "retrying without certificate verification for public DAM page",
                        file=sys.stderr,
                    )
                    ctx = ssl.create_default_context()
                    ctx.check_hostname = False
                    ctx.verify_mode = ssl.CERT_NONE
                    ssl_ctx = ctx
            if attempt < attempts:
                delay = min(2 ** attempt, 30)
                print(f"  WARN fetch attempt {attempt}/{attempts} ({try_url}) failed ({last_err}); retrying in {delay}s", file=sys.stderr)
                sleep_fn(delay)
    raise last_err


def main():
    html = fetch_html(URL)
    data = parse_page(html)
    if OUT.exists():
        cur = json.loads(OUT.read_text(encoding="utf-8"))
        if cur.get("date") == data["date"]:
            # Ensure history snapshot exists even if prices.json already matches.
            if not (HISTORY_DIR / f"{data['date']}.json").exists():
                write_history(cur)
            print(f"Already up to date: {data['date']}")
            return
    OUT.write_text(
        json.dumps(data, ensure_ascii=False, sort_keys=True, separators=(",", ":")),
        encoding="utf-8",
    )
    write_history(data)
    print(f"Updated prices.json to {data['date']} ({data['dateBn']})")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print(f"FAILED, prices.json untouched: {e}", file=sys.stderr)
        sys.exit(1)
