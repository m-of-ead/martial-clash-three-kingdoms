#!/usr/bin/env python3
"""Fetch selected openly licensed reference image endpoints; no external dependencies."""
import hashlib
import json
import pathlib
import urllib.parse
import urllib.request
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "local-images"
ALLOWED = {"collectionapi.metmuseum.org", "upload.wikimedia.org"}
MAX = 32 * 1024 * 1024

def check_url(url):
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme != "https" or parsed.hostname not in ALLOWED:
        raise ValueError("Not an approved HTTPS image source")

def image_ext(raw):
    if raw.startswith(b"\xff\xd8\xff"): return ".jpg"
    if raw.startswith(b"\x89PNG\r\n\x1a\n"): return ".png"
    if raw[:4] == b"RIFF" and raw[8:12] == b"WEBP": return ".webp"
    raise ValueError("Not a supported raster image")

def main():
    data = json.loads((ROOT / "index.json").read_text(encoding="utf-8"))["supplement_2026_12_14"]
    OUT.mkdir(exist_ok=True)
    report = []
    for entry in data["entries"]:
        for index, item in enumerate(entry["images"], 1):
            if not item["download"]: continue
            if item.get("canonical_photo_id"):
                print(entry["id"], "canonical", item["canonical_photo_id"])
                continue  # same photograph is managed by materialize.py
            row = {"id":entry["id"], "url":item["url"], "source":entry["source"],
                   "extra":entry["extra"], "rights":entry["rights"], "view":item["view"]}
            try:
                check_url(item["url"])
                req = urllib.request.Request(item["url"], headers={"User-Agent":"MartialClashReferenceCatalog/1.0 (research; https://github.com/m-of-ead/martial-clash-three-kingdoms)"})
                with urllib.request.urlopen(req, timeout=45) as resp:
                    check_url(resp.geturl())
                    raw = resp.read(MAX + 1)
                if not raw or len(raw) > MAX: raise ValueError("Invalid image size")
                ext = image_ext(raw)
                path = OUT / f'{entry["id"].lower()}-{index:02d}{ext}'
                sha = hashlib.sha256(raw).hexdigest()
                if path.exists() and hashlib.sha256(path.read_bytes()).hexdigest() != sha:
                    raise ValueError("Existing image differs; inspect manually")
                if not path.exists():
                    path.write_bytes(raw)
                row.update(status="ok", file=path.name, bytes=len(raw), sha256=sha)
            except Exception as exc:
                row.update(status="error", error=str(exc))
            report.append(row)
            print(row["id"], row["status"], row.get("file", row.get("error")))
    (OUT / "download-report.json").write_text(json.dumps({"checked_at":datetime.now(timezone.utc).isoformat(),"images":report},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    return int(any(row["status"] != "ok" for row in report))

if __name__ == "__main__":
    raise SystemExit(main())
