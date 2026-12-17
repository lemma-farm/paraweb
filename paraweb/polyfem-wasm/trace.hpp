#pragma once

// The browser callback receives a copy before PolyFEM reuses Eigen's storage.
#include <emscripten.h>

extern "C" {
void playground_ordering(const int *mapping, int n);
void playground_begin(int step);
void playground_step(int step, const double *solution, int n);
void playground_iteration(const double *start, const double *direction, int n, double energy, double residual, double slope);
void playground_status(double residual, bool converged, const char *reason);
void playground_trial(double alpha, bool accepted, const char *reason, double energy);
}
