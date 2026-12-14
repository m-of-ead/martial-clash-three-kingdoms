#!/usr/bin/env python3
"""Download only the explicitly reviewed open-license visual references.
No network access during normal game execution. Requires Pillow.
Run from any directory; never changes game assets or pushes to GitHub.
"""
import argparse
import hashlib
import io
import json
import os
import sys
import time
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
INDEX = ROOT / "index.json"
MANIFEST = ROOT / "manifest.json"
MAX_BYTES = 20 * 1024 * 1024
ALLOWED_HOSTS = {"collectionapi.metmuseum.org", "images.metmuseum.org",
                 "thumb.wikimedia.org", "upload.wikimedia.org"}
LICENSES = {"CC0-1.0", "CC-BY-SA-4.0"}

def check_url(url):
    u = urlsplit(url)
    if u.scheme != "https" or u.hostname not in ALLOWED_HOSTS or u.username or u.password:
        raise ValueError("Unapproved image host: " + url)

def local_path(r):
    p = (ROOT / r["local_path"]).resolve()
    if ROOT / "images" not in p.parents or p.suffix.lower() not in (".jpg", ".jpeg", ".png"):
        raise ValueError("Invalid image path: " + str(p))
    return p

def describe(data):
    from PIL import Image
    if not data or len(data) > MAX_BYTES:
        raise ValueError("Invalid image byte length")
    with Image.open(io.BytesIO(data)) as im:
        fmt = im.format
        im.verify()
    with Image.open(io.BytesIO(data)) as im:
        im.load()
        w, h = im.size
    if fmt not in ("JPEG", "PNG") or min(w,h) < 128:
        raise ValueError("Unexpected format or size")
    return {"sha256": hashlib.sha256(data).hexdigest(),
            "bytes": len(data), "width": w, "height": h, "format": fmt}

def fetch(url):
    check_url(url)
    req = Request(url, headers={"User-Agent": "MartialClashHistoricalReference/1.0 (+https://github.com/m-of-ead/martial-clash-three-kingdoms)", "Accept": "image/jpeg,image/png"})
    with urlopen(req, timeout=25) as resp:
        check_url(resp.geturl())
        if resp.status != 200 or not resp.headers.get_content_type().startswith("image/"):
            raise ValueError("Not an image response")
        return resp.read(MAX_BYTES + 1)

def write_json(path, data):
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, path)

def photographs(entries):
    """Keep one atlas ID per object and one independently verifiable row per view."""
    seen_ids, seen_paths, seen_urls = set(), set(), set()
    for item in entries:
        for view in [None, *item.get("additional_views", [])]:
            photo = dict(item)
            if view:
                photo.update(id=f"{item['id']}@{view['image_id']}", parent=item["id"],
                             image_id=view["image_id"], image_url=view["image_url"],
                             local_path=view["local_path"])
            if "image_id" in photo:
                expected = f"/iiif/{item['object_id']}/{photo['image_id']}/"
                if expected not in urlsplit(photo["image_url"]).path:
                    raise ValueError("Object/image ID mismatch: " + photo["id"])
            check_url(photo["image_url"])
            path = local_path(photo)
            if photo["id"] in seen_ids or path in seen_paths or photo["image_url"] in seen_urls:
                raise ValueError("Duplicate reference photograph: " + photo["id"])
            seen_ids.add(photo["id"])
            seen_paths.add(path)
            seen_urls.add(photo["image_url"])
            yield photo

def gallery(records, manifest):
    lines = ["# 本地历史参考图册", "", "仅包含已实际读取、解码并校验的本地文件。来源和许可见 [CREDITS](CREDITS.md)。", ""]
    by_id = {r["id"]: r for r in records}
    for row in manifest:
        if row.get("status") != "verified":
            continue
        r = by_id[row["id"]]
        if "parent" in r:
            continue
        lines += [f"## {r['id']} · {r['title']}", "",
                  f"![{r['title']}]({r['local_path']})", "",
                  f"{r['date']} · {r['evidence']} · {r['purpose']}", "",
                  f"{r['credit']} · [{r['license']}]({r['license_url']}) · [来源]({r['source_page']})", ""]
        if r.get("view_gallery"):
            count = 1 + len(r["additional_views"])
            lines += [f"[查看同一件藏品的 {count} 张馆藏照片]({r['view_gallery']})", ""]
    (ROOT / "LOCAL-GALLERY.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--verify", action="store_true", help="Verify archived photographs against manifest; list pending photos separately; never downloads.")
    args = ap.parse_args()
    records = list(photographs(json.loads(INDEX.read_text(encoding="utf-8"))["records"]))
    old = {}
    if MANIFEST.exists():
        rows = json.loads(MANIFEST.read_text(encoding="utf-8"))["records"]
        old = {r["id"]: r for r in rows}
        if args.verify and (len(rows) != len(old) or not set(old).issubset({r["id"] for r in records})):
            print("Manifest contains duplicate or unregistered photograph IDs.", file=sys.stderr)
            return 1
    if args.verify and not MANIFEST.exists():
        print("No manifest; local images have not been materialized.", file=sys.stderr)
        return 1
    output = []
    failures = 0
    pending = 0
    verified_count = 0
    for r in records:
        row = {"id": r["id"], "path": r["local_path"], "source": r["source_page"],
               "image_url": r["image_url"], "license": r["license"],
               "license_url": r["license_url"], "credit": r["credit"]}
        if "image_id" in r:
            row.update(object_id=r["object_id"], image_id=r["image_id"], parent_id=r.get("parent", r["id"]))
        try:
            if r["rights_status"] != "approved-for-reference-download" or r["license"] not in LICENSES:
                raise ValueError("Image rights not approved")
            p = local_path(r)
            prev = old.get(r["id"], {})
            if args.verify and not p.exists() and prev.get("status") != "verified":
                pending += 1
                print("PENDING", r["id"], str(p))
                continue
            if p.exists():
                meta = describe(p.read_bytes())
                if prev.get("status") != "verified" or prev.get("sha256") != meta["sha256"] or prev.get("image_url") != r["image_url"]:
                    raise ValueError("Existing file not verified against manifest; inspect manually, do not overwrite")
            else:
                if args.verify:
                    raise FileNotFoundError(str(p))
                data = fetch(r["image_url"])
                meta = describe(data)
                if p.suffix.lower() in (".jpg", ".jpeg") and meta["format"] != "JPEG":
                    raise ValueError("Unexpected PNG at JPEG destination")
                p.parent.mkdir(parents=True, exist_ok=True)
                tmp = p.with_suffix(p.suffix + ".tmp")
                tmp.write_bytes(data)
                os.replace(tmp, p)
                time.sleep(0.7)
            row.update(meta, status="verified")
            if args.verify and any(prev.get(k) != value for k, value in row.items()):
                raise ValueError("Manifest metadata does not match verified photograph")
            verified_count += 1
            print("OK", r["id"], meta["width"], "x", meta["height"])
        except Exception as exc:
            failures += 1
            row.update(status="failed", error=str(exc))
            print("FAIL", r["id"], str(exc), file=sys.stderr)
        output.append(row)
    if not args.verify:
        write_json(MANIFEST, {"schema":"visual-reference-manifest-v1", "records": output})
        gallery(records, output)
    print(f"Verified {verified_count}/{len(records)}; pending {pending}; failed {failures}")
    return 1 if failures else 0

if __name__ == "__main__":
    raise SystemExit(main())
