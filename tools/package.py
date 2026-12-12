#!/usr/bin/env python3
"""Builds the release archive dist/HumanCreator-<version>.zip (aiverse-studio-plugin-1).

The archive holds one folder, human-creator/, with plugin.json, main.js and main.css; plugin.json lists every file
with its SHA-256 (Studio extracts and loads only those). Version comes from package.json, the supported Studio range
from engine.lock.json. Run `node tools/build.mjs` first.
"""
import hashlib, json, sys, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main():
    version = json.loads((ROOT / "package.json").read_text())["version"]
    lock = json.loads((ROOT / "engine.lock.json").read_text())
    manifest = json.loads((ROOT / "plugin/plugin.json").read_text())
    built = ROOT / "build/plugin"
    files = {}
    for name in (manifest["entry"]["ui"], manifest["entry"]["style"]):
        path = built / name
        if not path.is_file():
            sys.exit(f"build/plugin/{name} missing: run `node tools/build.mjs`")
        files[name] = hashlib.sha256(path.read_bytes()).hexdigest()
    manifest.update(version=version, studio=lock["studio"], engine=lock["revision"], files=files)
    out = ROOT / "dist"
    out.mkdir(exist_ok=True)
    archive = out / f"HumanCreator-{version}.zip"
    with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr(f"{manifest['id']}/plugin.json", json.dumps(manifest, indent=2) + "\n")
        for name in files:
            z.write(built / name, f"{manifest['id']}/{name}")
    digest = hashlib.sha256(archive.read_bytes()).hexdigest()
    print(json.dumps({"archive": f"dist/{archive.name}", "size": archive.stat().st_size, "sha256": digest,
                      "version": version, "target": manifest["abi"]}, indent=1))


if __name__ == "__main__":
    main()
