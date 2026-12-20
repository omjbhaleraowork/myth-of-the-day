#!/usr/bin/env python3
"""
Pinterest auto-poster for Myth of the Day.

Reads:   pinterest-pins/pin-copy.csv
Uploads: pin images to Pinterest API v5 and records posted pins in
         pinterest-pins/pinterest-posted.json (so re-runs don't duplicate).

Usage:
  python pinterest_auto.py                  # dry run (default; no token needed)
  python pinterest_auto.py --list-boards    # show/fetch board names + IDs
  python pinterest_auto.py --publish        # upload unposted pins
  python pinterest_auto.py --publish --limit 3
  python pinterest_auto.py --publish --id odin-eye --id persephone-pomegranate
  python pinterest_auto.py --show-posted

Setup:
  Put your Pinterest access token in `.env` in the project root:
      PINTEREST_ACCESS_TOKEN=pina_...
  Token scopes needed: boards:read, pins:write (pins:read optional).

Notes:
  - Board names in the CSV must match Pinterest board names (case-insensitive).
  - A missing board is reported; create it on Pinterest, then rerun.
  - Uses only the Python standard library.
"""
import argparse
import base64
import csv
import json
import mimetypes
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

# Windows consoles sometimes use cp1252; keep unicode titles from crashing output.
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent
PINS_DIR = ROOT / "pinterest-pins"
DEFAULT_CSV = PINS_DIR / "pin-copy.csv"
POSTED_FILE = PINS_DIR / "pinterest-posted.json"
BOARDS_CACHE = PINS_DIR / "pinterest-boards.json"
ENV_FILE = ROOT / ".env"
API_BASE = "https://api.pinterest.com/v5"


def load_env():
    """Minimal .env loader (does not override existing env vars)."""
    if not ENV_FILE.exists():
        return
    for raw in ENV_FILE.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = val


def get_token(required=True):
    token = os.environ.get("PINTEREST_ACCESS_TOKEN", "").strip()
    if not token:
        token = os.environ.get("PINTEREST_TOKEN", "").strip()
    if not token and required:
        print("ERROR: PINTEREST_ACCESS_TOKEN is not set. Add it to .env or the environment.")
        sys.exit(2)
    return token


def api_request(method, path, token, body=None, retries=3):
    url = API_BASE + path
    data = None
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/json",
        "User-Agent": "MythOfTheDay-PinterestAuto/1.0",
    }
    if body is not None:
        data = json.dumps(body).encode("utf-8")
        headers["Content-Type"] = "application/json"

    last_error = None
    for attempt in range(retries):
        req = urllib.request.Request(url, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                raw = resp.read().decode("utf-8", "replace")
                return json.loads(raw) if raw else {}
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", "replace")
            if e.code == 429 and attempt < retries - 1:
                wait = int(e.headers.get("Retry-After", "10"))
                print(f"Rate limited; waiting {wait}s...")
                time.sleep(wait)
                continue
            last_error = f"HTTP {e.code}: {err_body[:800]}"
            if e.code == 401:
                last_error += "\nToken invalid/expired. Generate a new Pinterest access token."
            if e.code in (400, 401, 403, 404):
                break
            if attempt < retries - 1:
                time.sleep(2 * (attempt + 1))
        except urllib.error.URLError as e:
            last_error = f"Network error: {e}"
            if attempt < retries - 1:
                time.sleep(2 * (attempt + 1))
    raise RuntimeError(last_error or "Unknown API error")


def fetch_boards(token):
    boards = []
    bookmark = None
    while True:
        q = {"page_size": "100"}
        if bookmark:
            q["bookmark"] = bookmark
        data = api_request("GET", "/boards?" + urllib.parse.urlencode(q), token)
        boards.extend(data.get("items", []))
        bookmark = data.get("bookmark")
        if not bookmark:
            break
    return boards


def load_boards(token, refresh=False):
    if BOARDS_CACHE.exists() and not refresh:
        try:
            cached = json.loads(BOARDS_CACHE.read_text(encoding="utf-8"))
            if isinstance(cached, dict) and cached.get("by_name"):
                return cached
        except Exception:
            pass
    boards = fetch_boards(token)
    by_name = {}
    for b in boards:
        name = (b.get("name") or "").strip()
        if name:
            by_name[name.lower()] = {"id": b.get("id"), "name": name}
    cache = {"by_name": by_name, "fetched_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
    BOARDS_CACHE.write_text(json.dumps(cache, indent=2, ensure_ascii=False), encoding="utf-8")
    return cache


def load_posted():
    if POSTED_FILE.exists():
        try:
            return json.loads(POSTED_FILE.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {}


def save_posted(posted):
    POSTED_FILE.write_text(json.dumps(posted, indent=2, ensure_ascii=False), encoding="utf-8")


def load_rows(csv_path):
    with open(csv_path, "r", encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def image_content_type(path):
    ctype = mimetypes.guess_type(str(path))[0] or "image/png"
    if ctype not in ("image/png", "image/jpeg", "image/webp"):
        ctype = "image/png"
    return ctype


def build_pin_payload(row, board_id, image_path):
    data_b64 = base64.b64encode(image_path.read_bytes()).decode("ascii")
    alt = row.get("alt_text") or (row.get("title", "") + " - Myth of the Day")
    payload = {
        "board_id": str(board_id),
        "title": row.get("title", "")[:100],
        "description": row.get("description", "")[:800],
        "link": row.get("link", ""),
        "alt_text": alt[:500],
        "media_source": {
            "source_type": "image_base64",
            "content_type": image_content_type(image_path),
            "data": data_b64,
        },
    }
    return payload


def print_boards(cache):
    by_name = cache.get("by_name", {})
    if not by_name:
        print("No boards found.")
        return
    for key in sorted(by_name):
        b = by_name[key]
        print(f"- {b['name']}  (id: {b['id']})")


def main():
    parser = argparse.ArgumentParser(description="Auto-post Myth of the Day pins to Pinterest.")
    parser.add_argument("--csv", default=str(DEFAULT_CSV), help="Path to pin-copy.csv")
    parser.add_argument("--publish", action="store_true", help="Actually upload pins (default is dry run)")
    parser.add_argument("--limit", type=int, default=0, help="Max number of new pins to upload")
    parser.add_argument("--id", action="append", default=[], help="Only process this CSV id (repeatable)")
    parser.add_argument("--list-boards", action="store_true", help="Show Pinterest board names/IDs")
    parser.add_argument("--refresh-boards", action="store_true", help="Re-fetch board list")
    parser.add_argument("--show-posted", action="store_true", help="Show posted pins and exit")
    parser.add_argument("--mark-posted", action="append", default=[], metavar="ID", help="Mark a CSV id as already posted (e.g. manual upload), repeatable")
    args = parser.parse_args()

    load_env()

    if args.mark_posted:
        posted = load_posted()
        for rid in args.mark_posted:
            posted[rid] = {
                "pin_id": None,
                "board": "manual",
                "link": "",
                "manual": True,
                "posted_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            }
            print(f"Marked as posted: {rid}")
        save_posted(posted)
        if not args.publish and not args.list_boards and not args.show_posted:
            return

    if args.show_posted:
        posted = load_posted()
        if not posted:
            print("No pins posted yet.")
        for k, v in posted.items():
            print(f"- {k}: pin_id={v.get('pin_id')} posted_at={v.get('posted_at')} board={v.get('board')}")
        return

    token = get_token(required=args.publish or args.list_boards or args.refresh_boards)

    if args.list_boards or args.refresh_boards:
        cache = load_boards(token, refresh=True)
        print("Boards:")
        print_boards(cache)
        if not args.publish:
            return

    csv_path = Path(args.csv)
    if not csv_path.exists():
        print(f"ERROR: CSV not found: {csv_path}")
        sys.exit(2)
    rows = load_rows(csv_path)
    if args.id:
        ids = set(args.id)
        rows = [r for r in rows if r.get("id") in ids]
        missing = ids - {r.get("id") for r in rows}
        if missing:
            print("WARNING: IDs not found in CSV:", ", ".join(sorted(missing)))

    posted = load_posted()
    pending = [r for r in rows if r.get("id") and r.get("id") not in posted]
    if args.limit and args.limit > 0:
        pending = pending[:args.limit]

    print(f"CSV rows: {len(rows)} | already posted: {len(rows) - len([r for r in rows if r.get('id') and r.get('id') not in posted])} | pending: {len(pending)}")
    if not pending:
        print("Nothing new to post.")
        return

    if not args.publish:
        print("\nDRY RUN (no uploads). Pending pins:")
        for r in pending:
            img = PINS_DIR / r.get("image", "")
            ok = img.exists()
            print(f"  - {r.get('id')} | board={r.get('board')} | title={r.get('title')} | image={'OK' if ok else 'MISSING'} ({img.name})")
        print("\nRun with --publish to upload (requires PINTEREST_ACCESS_TOKEN in .env).")
        return

    cache = load_boards(token, refresh=args.refresh_boards)
    by_name = cache.get("by_name", {})

    ok_count = 0
    fail_count = 0
    for r in pending:
        rid = r.get("id", "")
        board_name = (r.get("board") or "").strip()
        board_info = by_name.get(board_name.lower())
        if not board_info:
            print(f"FAIL {rid}: board not found: '{board_name}'. Available: {', '.join(sorted(v['name'] for v in by_name.values()))}")
            fail_count += 1
            continue
        img = PINS_DIR / r.get("image", "")
        if not img.exists():
            print(f"FAIL {rid}: image missing: {img}")
            fail_count += 1
            continue
        try:
            payload = build_pin_payload(r, board_info["id"], img)
            result = api_request("POST", "/pins", token, body=payload)
            pin_id = result.get("id")
            posted[rid] = {
                "pin_id": pin_id,
                "board": board_info["name"],
                "link": r.get("link", ""),
                "posted_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            }
            save_posted(posted)
            ok_count += 1
            print(f"OK   {rid} -> pin_id={pin_id} (board: {board_info['name']})")
        except Exception as e:
            fail_count += 1
            print(f"FAIL {rid}: {e}")

    print(f"\nDone. Uploaded: {ok_count}, failed: {fail_count}. Posted file: {POSTED_FILE}")
    if fail_count:
        sys.exit(1)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nCancelled.")
