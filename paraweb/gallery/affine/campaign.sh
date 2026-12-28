#!/usr/bin/env bash
# Run from the repo root after building the experimental solver.
set -eu
workers=${JOBS:-6}
launch_affine_batch() {
    local name=$1 groups=$2 methods=$3 repeats=$4 workers=$5
    local output=.tools/affine/"$name"
    local pids=()
    mkdir -p "$output"
    for ((i=0;i<workers;i++)); do
        node paraweb/gallery/affine/bench.mjs "$groups" "$methods" "$i" "$workers" "$repeats" "$name" >"$output/$i.log" 2>&1 &
        pids+=("$!")
    done
    for pid in "${pids[@]}"; do wait "$pid"; done
}
case "${1:-}" in
    first) AFFINE_FINE=1 launch_affine_batch first analytic,hard,strict,planar newton,cap,euclidean,inverse,norm,area,ridge,hybrid,local-norm,smooth 1 "$workers";;
    broad) launch_affine_batch broad survey,nearby,contacts newton,cap,area,pressure 1 "$workers";;
    limits) launch_affine_batch limits hard,analytic newton,area:0.5,area,area:0.95,pressure,fraction,safety 1 "$workers";;
    timing) launch_affine_batch timing timing newton,cap,area,pressure,inverse,ridge 5 "$workers";;
    local) launch_affine_batch local local newton,cap,area,pressure 1 "$workers";;
    speed) launch_affine_batch speed hard newton,area,pressure 3 "$workers";;
    series) launch_affine_batch series hard,analytic,local,strict newton,pressure,straight,exp,poly2,t4,t8,cube,poly8,s16,s64,path 1 "$workers";;
    scaling) launch_affine_batch scaling survey,nearby,contacts,planar newton,pressure,exp,poly2,poly8,s64 1 "$workers";;
    replicas) launch_affine_batch replicas replicas newton,pressure,exp,poly2,cube,poly8,s16,s64,path 1 "$workers";;
    guarded) launch_affine_batch guarded replicas,hard newton,pressure,exp,exp-floor,poly8,poly8-floor,s64,s64-floor 1 "$workers";;
    recovery) launch_affine_batch recovery recovery newton,pressure,exp,exp-floor,poly8,poly8-floor,s64,s64-floor 1 "$workers";;
    repeat) launch_affine_batch repeat hard newton,pressure,straight,exp,poly2,t4,t8,cube,poly8,s16,s64,path 3 "$workers";;
    *) echo 'Choose first, broad, limits, timing, local, speed, series, scaling, replicas, guarded, recovery or repeat.' >&2; exit 1;;
esac
