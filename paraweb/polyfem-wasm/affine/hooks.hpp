#pragma once
#include <emscripten.h>
#include <polysolve/nonlinear/Problem.hpp>

namespace affine {
using Problem = polysolve::nonlinear::Problem;
using Vec = Problem::TVector;

void accumulate_time(double elapsed);
struct SolveClock {
    double start = emscripten_get_now();
    ~SolveClock() { accumulate_time(emscripten_get_now() - start); }
};
void start_direction();
void fallback(Problem &, const Vec &, Vec &);
}
