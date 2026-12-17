#!/usr/bin/env python3
"""Checks dist/HumanCreator-<version>.zip the way Studio's plugin manager does.

With AIVERSE_ROOT (an AIVERSE checkout) the archive is extracted and verified by that checkout's
tools/studio-plugins/manager.py (manifest fields, permissions, Studio range syntax, file digests). Without it only
the archive layout and digests are checked here.
"""
import hashlib, json, os, sys, tempfile, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
version = json.loads((ROOT / "package.json").read_text())["version"]
archive = ROOT / "dist" / f"HumanCreator-{version}.zip"
if not archive.is_file():
    sys.exit(f"{archive.relative_to(ROOT)} missing: run `python3 tools/package.py`")

with zipfile.ZipFile(archive) as z:
    names = sorted(z.namelist())
    assert names == ["human-creator/main.css", "human-creator/main.js", "human-creator/plugin.json"], names
    manifest = json.loads(z.read("human-creator/plugin.json"))
    for name, sha in manifest["files"].items():
        assert hashlib.sha256(z.read("human-creator/" + name)).hexdigest() == sha, name
    assert manifest["abi"] == "aiverse-studio-plugin-1" and manifest["trust"] == "trusted"
    assert manifest["studio"] == ">=4.1.0 <5.1.0"
    assert manifest["studio"] == json.loads((ROOT / "engine.lock.json").read_text())["studio"]
    with tempfile.TemporaryDirectory() as tmp:
        z.extractall(tmp)
        engine = os.environ.get("AIVERSE_ROOT")
        if engine:
            sys.path.insert(0, str(Path(engine) / "tools/studio-plugins"))
            import manager
            kind, info, files = manager.verify(Path(tmp) / "human-creator")
            assert kind == "plugin", kind
            print(f"Studio plugin manager accepts {archive.name}: kind {kind}, {len(files)} files, Studio {info['studio']}")
        else:
            print(f"{archive.name}: layout and digests OK (set AIVERSE_ROOT to run Studio's manager check)")
