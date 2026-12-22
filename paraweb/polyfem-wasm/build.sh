#!/usr/bin/env bash
# Build the pinned upstream solver and its original CLI for a Web Worker.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
tools_dir="${POLYFEM_TOOLS:-$root/.tools}"
work="$tools_dir/polyfem-web"
sdk="${EMSDK:-$tools_dir/emsdk}"
export PATH="$tools_dir/build-env/bin:$PATH"
mkdir -p "$work"
if [[ ! -x "$sdk/upstream/emscripten/emcc" ]]; then
    [[ -d "$sdk" ]] || git clone --depth 1 https://github.com/emscripten-core/emsdk.git "$sdk"
    "$sdk/emsdk" install 3.1.74
    "$sdk/emsdk" activate 3.1.74
fi
source "$sdk/emsdk_env.sh" >/dev/null
# Use separate checkouts so the native build and shared CPM cache stay pristine.
prepare_checkout() {
    local name=$1 repository=$2 revision=$3
    shift 3
    local patches=("$@") i
    local source="$work/$name"
    if [[ ! -d "$source/.git" ]]; then
        git init -q "$source"
        git -C "$source" fetch --quiet --depth 1 "$repository" "$revision"
        git -C "$source" checkout --quiet --detach FETCH_HEAD
    fi
    if [[ $(git -C "$source" rev-parse HEAD) != "$revision" ]]; then
        echo "Expected $source at $revision." >&2
        exit 1
    fi
    # Repeated builds reuse already-patched sources and compiled objects.
    # A later patch may extend a hunk from its prerequisite.
    for ((i=${#patches[@]}-1; i>=0; i--)); do
        if git -C "$source" apply --reverse --check "$here/${patches[i]}" 2>/dev/null; then
            break
        fi
    done
    for ((i++; i<${#patches[@]}; i++)); do
        git -C "$source" apply "$here/${patches[i]}"
    done
}
prepare_checkout src https://github.com/polyfem/polyfem.git \
    76205bfd1247570abbb9e552347b8b44cc62b0b2 polyfem.patch
prepare_checkout src https://github.com/polyfem/polyfem.git \
    76205bfd1247570abbb9e552347b8b44cc62b0b2 balanced-squared-strain.patch
prepare_checkout src https://github.com/polyfem/polyfem.git \
    76205bfd1247570abbb9e552347b8b44cc62b0b2 self-contact.patch
prepare_checkout src https://github.com/polyfem/polyfem.git \
    76205bfd1247570abbb9e552347b8b44cc62b0b2 static-trace.patch
prepare_checkout polysolve https://github.com/polyfem/polysolve.git \
    2c110641867c01de40418b56f2586f590c17c862 polysolve.patch armijo-refinement.patch armijo-preflight-bracket.patch
cmake_args=()
for backend in MPI ACCELERATE CHOLMOD UMFPACK SUPERLU SPQR MKL CUSOLVER PARDISO HYPRE AMGCL SPECTRA; do
    cmake_args+=("-DPOLYSOLVE_WITH_${backend}=OFF")
done
for option in TESTS OPTIMIZATION MISO MMG CCACHE OPENMP PYTHON; do
    cmake_args+=("-DPOLYFEM_WITH_${option}=OFF")
done
emcmake cmake -S "$work/src" -B "$work/build" -G Ninja \
    -DPLAYGROUND_DIR="$here" -DCPM_polysolve_SOURCE="$work/polysolve" \
    -DCMAKE_BUILD_TYPE=MinSizeRel -DZLIB_BUILD_SHARED=OFF -DCMAKE_POLICY_VERSION_MINIMUM=3.5 \
    -DCMAKE_PROJECT_TOP_LEVEL_INCLUDES="${POLYFEM_SERIAL_CMAKE:-$here/serial/tbb.cmake}" \
    -DCPM_SOURCE_CACHE="${CPM_SOURCE_CACHE:-$HOME/.cache/CPM}" \
    -DCMAKE_C_FLAGS=-fexceptions -DCMAKE_CXX_FLAGS=-fexceptions \
    -DPOLYFEM_THREADING=NONE -DPOLYFEM_PORTABLE_BUILD=ON \
    -DIPC_TOOLKIT_WITH_ABSEIL=OFF -DIPC_TOOLKIT_WITH_FILIB=OFF \
    -DIPC_TOOLKIT_WITH_SIMD=OFF -DIPC_TOOLKIT_WITH_MESHFEM_SPARSE=OFF \
    "${cmake_args[@]}"
cmake --build "$work/build" --target PolyFEM_bin -j "${BUILD_JOBS:-12}"

destination="$root/paraweb/public/polyfem-engine"
mkdir -p "$destination"
install -m 644 "$work/build/polyfem.mjs" "$work/build/polyfem.wasm" "$destination/"
python3 "$here/notices.py" "$work/build/CMakeCache.txt" "$work/src" \
    "$sdk/upstream/emscripten" "$destination/THIRD-PARTY-NOTICES.txt"
