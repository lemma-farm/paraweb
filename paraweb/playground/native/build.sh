#!/usr/bin/env bash
# Rebuild with Zig 0.13.0 (Clang + LLD); ZIG may point to a local executable.
# The build needs no sysroot. Keep floating-point reassociation and FMA disabled:
# replay tests compare the native and JavaScript floating-point traces exactly.
set -euo pipefail
cd "$(dirname "$0")"
compiler="${ZIG:-zig}"
objects="$(mktemp -d)"
trap 'rm -r -- "$objects"' EXIT
common=(-target wasm32-freestanding -O2 -ffp-contract=off -fno-fast-math)
"$compiler" cc "${common[@]}" -c solver.c -o "$objects/solver.o"
"$compiler" c++ "${common[@]}" -std=c++17 -fno-exceptions -fno-rtti \
  -c ../upstream/barrier.cpp -o "$objects/barrier.o"
"$compiler" c++ "${common[@]}" -std=c++17 -fno-exceptions -fno-rtti \
  -c ../upstream/backtracking.cpp -o "$objects/backtracking.o"
"$compiler" cc "${common[@]}" -nostdlib -Wl,--gc-sections -Wl,--no-entry -Wl,--export-memory \
  -Wl,-z,stack-size=131072 -Wl,--strip-all "$objects"/*.o -o solver.wasm
