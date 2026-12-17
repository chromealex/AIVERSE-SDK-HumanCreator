#!/usr/bin/env python3
"""Engine sources of the Human Creator plugin, pinned in engine.lock.json.

The Human Creator windows live in this repository (src/web). The lock pins one engine revision for two things:
the few Studio helpers the bundle imports (clipboard, asset kinds, dock events) and the contract files the tests
check against: the plugin API, the typed studio.human* methods and their native handlers.

  python3 tools/engine.py lock     # AIVERSE_ROOT=<checkout>: pin its HEAD and the files the bundle uses
  python3 tools/engine.py fetch    # download the pinned files into build/engine/<revision> and check SHA-256
  python3 tools/engine.py verify   # AIVERSE_ROOT=<checkout>: check its files against the lock
"""
import hashlib, json, os, subprocess, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LOCK = ROOT / "engine.lock.json"
REPOSITORY = "https://github.com/chromealex/AIVERSE"
# Studio side the bundle talks to: kept in the lock so a change there shows up as a lock diff.
CONTRACT = ["apps/studio-web/src/pluginHost.ts", "apps/studio-web/src/types.ts",
            "apps/studio-native/StudioHumanCreator.h", "apps/studio-native/StudioHumanCreator.cpp",
            "apps/studio-native/StudioHost.cpp", "apps/studio-native/StudioSession.cpp", "apps/studio-native/StudioSession.h"]


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def engine_root():
    value = os.environ.get("AIVERSE_ROOT")
    if not value:
        sys.exit("Set AIVERSE_ROOT to an AIVERSE checkout.")
    return Path(value).resolve()


def lock():
    engine = engine_root()
    revision = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=engine, text=True).strip()
    if subprocess.check_output(["git", "status", "--porcelain", "--", "apps/studio-web/src", "apps/studio-native"],
                               cwd=engine, text=True).strip():
        sys.exit("AIVERSE_ROOT has local changes under apps/studio-web/src or apps/studio-native: pin a committed revision.")
    subprocess.run(["node", str(ROOT / "tools/build.mjs"), "--discover"], check=True, cwd=ROOT,
                   env={**os.environ, "AIVERSE_ROOT": str(engine)})
    inputs = json.loads((ROOT / "build/inputs.json").read_text())
    previous = json.loads(LOCK.read_text()) if LOCK.exists() else {}
    data = {
        "repository": REPOSITORY,
        "revision": revision,
        "studio": previous.get("studio", ">=4.1.0 <5.1.0"),
        "files": [{"path": p, "sha256": sha(engine / p)} for p in inputs],
        "contract": [{"path": p, "sha256": sha(engine / p)} for p in CONTRACT],
    }
    LOCK.write_text(json.dumps(data, indent=2) + "\n")
    print(f"engine.lock.json: {len(inputs)} files + {len(CONTRACT)} contract files at {revision[:12]}")


def entries(data):
    return data["files"] + data.get("contract", [])


def fetch():
    data = json.loads(LOCK.read_text())
    raw = data["repository"].replace("https://github.com/", "https://raw.githubusercontent.com/")
    target = ROOT / "build/engine" / data["revision"]
    for entry in entries(data):
        path = target / entry["path"]
        if path.exists() and sha(path) == entry["sha256"]:
            continue
        path.parent.mkdir(parents=True, exist_ok=True)
        url = f"{raw}/{data['revision']}/{entry['path']}"
        with urllib.request.urlopen(url, timeout=60) as response:
            body = response.read()
        if hashlib.sha256(body).hexdigest() != entry["sha256"]:
            sys.exit(f"{entry['path']}: SHA-256 does not match engine.lock.json")
        path.write_bytes(body)
    print(f"engine sources at {data['revision'][:12]}: {len(entries(data))} files verified")


def verify():
    engine = engine_root()
    data = json.loads(LOCK.read_text())
    bad = [e["path"] for e in entries(data) if not (engine / e["path"]).is_file() or sha(engine / e["path"]) != e["sha256"]]
    for path in bad:
        print("differs from engine.lock.json:", path)
    if bad:
        sys.exit(1)
    print(f"AIVERSE_ROOT matches engine.lock.json ({len(entries(data))} files)")


if __name__ == "__main__":
    command = sys.argv[1] if len(sys.argv) > 1 else ""
    {"lock": lock, "fetch": fetch, "verify": verify}.get(command, lambda: sys.exit(__doc__))()
