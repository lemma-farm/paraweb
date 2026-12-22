// Adapted from PolySolve Backtracking::compute_descent_step_size and Armijo::criteria
// at 2c110641. Keep the step update, energy test and their operation order.
// Replace Eigen vectors, objective interface, exceptions and logging with bounded
// arrays and a trace callback. The full PolyFEM backend uses its own upstream driver.
extern "C" int trial_valid(double);
extern "C" double trial_energy(const double *);
extern "C" void record_trial(double, int, int, double, int, int);

struct Trial {
    double alpha, energy;
    int obstruction;
    bool armijo_ok;
    int probe;
};

extern "C" double polysolve_backtrack(const double *x, const double *direction, int n,
    double slope, double old_energy, double c, double step_ratio, int trial_limit, int refine)
{
    if (n < 1 || n > 48 || trial_limit > 40) return 0;
    if (refine && !(step_ratio >= 0.1 && step_ratio <= 0.9)) return 0;
    const double armijo_criteria = c * slope;
    auto sample = [&](double alpha) {
        Trial t{alpha, __builtin_nan(""), trial_valid(alpha), false, -1};
        if (!t.obstruction) {
            double candidate[48];
            for (int j = 0; j < n; ++j) candidate[j] = x[j] + alpha * direction[j];
            t.energy = trial_energy(candidate);
            t.armijo_ok = __builtin_isfinite(t.energy) && t.energy <= old_energy + alpha * armijo_criteria;
        }
        return t;
    };
    // With an upper bound B, step_size = step_ratio * B. Each initial gap is
    // at least 0.05 B, so the outward walk can use at most 20 intervals plus
    // roundoff at the boundary. Reserve space for the anchor, 40 ordinary
    // trials, both midpoints, and that bounded walk.
    Trial history[64] = {{0, old_energy, 0, false, -1}};
    int count = 1;
    auto cached_sample = [&](double alpha, int probe) {
        for (int j = 0; j < count; ++j) {
            const double tolerance = 8 * __DBL_EPSILON__ * __builtin_fmax(alpha, history[j].alpha);
            if (__builtin_fabs(alpha - history[j].alpha) <= tolerance) return j;
        }
        history[count] = sample(alpha);
        history[count].probe = probe;
        return count++;
    };
    double step_size = 1, upper = 0;
    for (int i = 0; i < trial_limit; step_size *= step_ratio, ++i) {
        const Trial baseline = sample(step_size);
        if (!refine || !baseline.armijo_ok) {
            record_trial(step_size, baseline.armijo_ok, baseline.obstruction, baseline.energy, -1, baseline.armijo_ok);
            if (baseline.armijo_ok) return step_size;
            if (refine) {
                history[count++] = baseline;
                upper = step_size; // Every interior sample independently calls trial_valid.
            }
            continue;
        }
        const int first = count;
        history[count++] = baseline;
        history[first].probe = 0;
        int best = first;
        const int lower = cached_sample(step_size / 2, 1);
        if (history[lower].armijo_ok && history[lower].energy < history[best].energy) best = lower;
        if (upper > 0) {
            const int right = cached_sample((step_size + upper) / 2, 2);
            if (history[right].armijo_ok && history[right].energy < history[best].energy) best = right;
        }
        const double bound = upper > 0 ? upper : step_size;
        int left = 0, right = -1;
        for (int j = 0; j < count; ++j) {
            const double a = history[j].alpha;
            if (a < history[best].alpha && a > history[left].alpha) left = j;
            if (a > history[best].alpha && a <= bound && (right < 0 || a < history[right].alpha)) right = j;
        }
        auto energy = [&](int j) {
            return j >= 0 && __builtin_isfinite(history[j].energy) ? history[j].energy : __builtin_inf();
        };
        const bool prefer_right = right >= 0 && (energy(right) < energy(left) ||
            (energy(right) == energy(left) && history[right].armijo_ok && !history[left].armijo_ok));
        const double delta = history[best].alpha - history[prefer_right ? right : left].alpha;
        for (;;) {
            const double a = __builtin_fmin(bound, __builtin_fmax(0., history[best].alpha + delta));
            const int next = cached_sample(a, 3);
            if (!history[next].armijo_ok || history[next].energy >= history[best].energy) break;
            best = next;
        }
        for (int j = first; j < count; ++j) {
            const Trial &t = history[j];
            record_trial(t.alpha, t.armijo_ok, t.obstruction, t.energy, t.probe, j == best);
        }
        return history[best].alpha;
    }
    return 0;
}
