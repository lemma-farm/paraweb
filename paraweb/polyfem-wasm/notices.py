"""Collect redistribution notices from the exact sources selected by CPM."""
import re
import sys
from pathlib import Path

cache, polyfem, sdk, destination = map(Path, sys.argv[1:])
packages = {"PolyFEM": polyfem, "Emscripten": sdk,
            "LLVM libc++": sdk / "system/lib/libcxx",
            "LLVM libc++abi": sdk / "system/lib/libcxxabi",
            "musl": sdk / "system/lib/libc/musl"}
for name, path in re.findall(r"^CPM_PACKAGE_(.*?)_SOURCE_DIR:INTERNAL=(.*)$", cache.read_text(), re.M):
    packages[name] = Path(path)
headers = {"geogram_multi_precision": "MultiPrecision_psm.h", "natsort": "strnatcmp.h"}
with destination.open("w", encoding="utf-8") as out:
    print("PolyFEM browser engine and its bundled dependencies\n", file=out)
    for name, folder in sorted(packages.items(), key=lambda pair: pair[0].lower()):
        print(f"\n=== {name} ===\n", file=out)
        if name in headers:
            source = (folder / headers[name]).read_text()
            print(source[source.index("/*"):source.index("*/") + 2], file=out)
            continue
        notices = sorted(f for f in folder.iterdir() if f.is_file() and
                         f.name.upper().startswith(("COPYING", "COPYRIGHT", "LICENSE", "LICENCE", "NOTICE")))
        if not notices:
            raise RuntimeError(f"No notice found for {name} at {folder}")
        for notice in notices:
            print(f"--- {notice.name} ---\n{notice.read_text(errors='replace')}", file=out)
