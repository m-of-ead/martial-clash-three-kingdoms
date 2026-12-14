#!/usr/bin/env python3
"""Export real independent portrait crops from the immutable project master images.
Requires Pillow; no network; does not synthesize missing views or change source masters.
"""
from pathlib import Path
import argparse
import hashlib
import json
from PIL import Image

ROOT = Path(__file__).resolve().parent
def blob_sha(path):
    data = path.read_bytes()
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--output", type=Path, default=ROOT / "exports")
    ns = ap.parse_args()
    index = json.loads((ROOT / "index.json").read_text(encoding="utf-8"))
    for row in index["master_files"]:
        path = ROOT / row["path"]
        if not path.is_file() or blob_sha(path) != row["git_blob_sha"]:
            raise SystemExit("Master missing or SHA mismatch: " + str(path))
    out = ns.output.resolve()
    results = []
    for row in index["characters"]:
        folder = out / row["id"].lower()
        folder.mkdir(parents=True, exist_ok=True)
        src = row["source_priority"]
        atlas = ROOT / src["face"]
        with Image.open(atlas) as source:
            assert list(source.size) == src["face_atlas_dimensions"]
            for kind, coords in [("calm", src["face_calm_crop"]), ("rally", src["face_rally_crop"])]:
                x, y, w, h = coords
                dest = folder / ("face-" + kind + ".png")
                source.crop((x, y, x+w, y+h)).save(dest)
                with Image.open(dest) as im:
                    im.verify()
                results.append({"id":row["id"],"type":"existing-angle-expression-"+kind,"path":str(dest.relative_to(out)),"source":src["face"],"source_crop_xywh":coords,"sha256":hashlib.sha256(dest.read_bytes()).hexdigest()})
        with Image.open(ROOT / src["body"]) as body:
            dest = folder / "full-body-existing-angle.png"
            body.save(dest)
            results.append({"id":row["id"],"type":"existing-right-facing-stance","path":str(dest.relative_to(out)),"source":src["body"],"sha256":hashlib.sha256(dest.read_bytes()).hexdigest()})
    (out/"manifest.json").write_text(json.dumps({"schema":"casting-reference-exports-v1","note":"Existing images only. Not a turnaround or new angle.", "records":results},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(f"Exported {len(results)} actual reference images, no new views.")
if __name__ == "__main__":
    main()
