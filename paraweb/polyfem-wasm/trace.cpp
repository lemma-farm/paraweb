#include "trace.hpp"

EM_JS(void, playground_ordering, (const int *mapping, int n), {
    Module['onPolyFEMTrace']?.({
        type: 'ordering', inputToNode: Array.from(HEAP32.subarray(mapping / 4, mapping / 4 + n))
    });
});

EM_JS(void, playground_begin, (int step), {
    Module['onPolyFEMTrace']?.({type: 'begin', step});
});

EM_JS(void, playground_step, (int step, const double *solution, int n), {
    Module['onPolyFEMTrace']?.({
        type: 'step', step, solution: Array.from(HEAPF64.subarray(solution / 8, solution / 8 + n))
    });
});

EM_JS(void, playground_iteration, (const double *start, const double *direction, int n, double energy, double residual, double slope), {
    Module['onPolyFEMTrace']?.({
        type: 'iteration',
        start: Array.from(HEAPF64.subarray(start / 8, start / 8 + n)),
        direction: Array.from(HEAPF64.subarray(direction / 8, direction / 8 + n)),
        energy, residual, slope
    });
});

EM_JS(void, playground_trial, (double alpha, bool accepted, const char *reason, double energy), {
    Module['onPolyFEMTrace']?.({
        type: 'trial', alpha, accepted: !!accepted, reason: UTF8ToString(reason),
        energy: Number.isFinite(energy) ? energy : null
    });
});

EM_JS(void, playground_status, (double residual, bool converged, const char *reason), {
    Module['onPolyFEMTrace']?.({type: 'status', residual, converged: !!converged, reason: UTF8ToString(reason)});
});
