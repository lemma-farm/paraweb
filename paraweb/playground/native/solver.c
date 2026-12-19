// Freestanding 2D IPC kernel. The host supplies validated topology and collects
// immutable trace snapshots at Newton, line-search, and time-step boundaries.
#include <stddef.h>

#define MAX_VERTICES 24
#define MAX_DOF (2 * MAX_VERTICES)
#define MAX_ELEMENTS 40
#define MAX_CANDIDATES (MAX_VERTICES * 3 * MAX_ELEMENTS)
#define IMPORT(name) __attribute__((import_module("env"), import_name(name)))
#define EXPORT(name) __attribute__((export_name(name)))

extern double host_log(double) IMPORT("log");
extern double host_hypot(double, double) IMPORT("hypot");
extern void trace_iteration(double *, double *, double, double, double, double) IMPORT("iteration");
extern void trace_trial(double, int, double) IMPORT("trial");
extern void trace_step(double *, double *, int, double, int) IMPORT("step");

enum Result { CONVERGED, NONFINITE, NEWTON_LIMIT, FACTORIZATION, NOT_DESCENT, SEARCH_LIMIT };
enum Trial { ACCEPTED, INVERSION, GROUND, CONTACT, DECREASE };

typedef struct {
  double area, det, gx[3], gy[3];
  int ids[3], dofs[6];
} Element;
static Element elements[MAX_ELEMENTS];
static int candidates[MAX_CANDIDATES][3], free_dofs[MAX_DOF];
static double position[MAX_DOF], velocity[MAX_DOF], mass[MAX_VERTICES], prediction[MAX_DOF];
static double rest[MAX_DOF], loads[MAX_DOF];
static double gradient[MAX_DOF], hessian[MAX_DOF][MAX_DOF], direction[MAX_DOF];
static int ndof, nfree, nelements, ncandidates;
static double dt, young, poisson, gravity, ground, dhat, kappa, tolerance, armijo, shrink;
static int ground_collision, max_newton, max_trials, material_mode, statics;
enum { NEO_HOOKEAN, SPECTRAL_LOG, SQUARED_STRAIN_LOG, BALANCED_SQUARED_STRAIN, SQUARED_STRAIN_NEG_LOG };

EXPORT("configure")
int configure(int vertices, int nf, int ne, int nc, double h, double E, double nu, double grav,
              double ground_y, double dh, double stiffness, double tol, double decrease, double factor,
              int ground_enabled, int iterations, int trials, int material, int static_solve) {
  if (vertices < 1 || vertices > MAX_VERTICES || nf < 0 || nf > 2 * vertices || ne < 1 ||
      ne > MAX_ELEMENTS || nc < 0 || nc > MAX_CANDIDATES)
    return 0;
  ndof = vertices * 2;
  nfree = nf;
  nelements = ne;
  ncandidates = nc;
  dt = h;
  young = E;
  poisson = nu;
  gravity = grav;
  ground = ground_y;
  dhat = dh;
  kappa = stiffness;
  tolerance = tol;
  armijo = decrease;
  shrink = factor;
  ground_collision = ground_enabled;
  material_mode = material;
  statics = static_solve;
  max_newton = iterations;
  max_trials = trials;
  return 1;
}

// Input buffers are fixed-size module memory. Each instance holds one scene.
EXPORT("positions") double *positions(void) { return position; }
EXPORT("velocities") double *velocities(void) { return velocity; }
EXPORT("rest_positions") double *rest_positions(void) { return rest; }
EXPORT("forces") double *forces(void) { return loads; }
EXPORT("masses") double *masses(void) { return mass; }
EXPORT("free_indices") int *free_indices(void) { return free_dofs; }
EXPORT("contact_indices") int *contact_indices(void) { return &candidates[0][0]; }
EXPORT("set_element")
void set_element(int i, int a, int b, int c, double area, double det, double gx0, double gx1, double gx2,
                 double gy0, double gy1, double gy2) {
  if ((unsigned)i >= (unsigned)nelements)
    return;
  elements[i] = (Element){area,
                          det,
                          {gx0, gx1, gx2},
                          {gy0, gy1, gy2},
                          {a, b, c},
                          {2 * a, 2 * a + 1, 2 * b, 2 * b + 1, 2 * c, 2 * c + 1}};
}
static double cross(double a, double b, double c, double d) { return a * d - b * c; }
static double min(double a, double b) { return a < b ? a : b; }
static double max(double a, double b) { return a > b ? a : b; }
static double clamp01(double a) { return max(0, min(1, a)); }
static double area2(const double *x, int a, int b, int c) {
  return cross(x[2 * b] - x[2 * a], x[2 * b + 1] - x[2 * a + 1], x[2 * c] - x[2 * a],
               x[2 * c + 1] - x[2 * a + 1]);
}

typedef struct {
  double energy, d1, d2;
} Barrier;
extern double ipc_barrier_value(double s);
extern double ipc_barrier_first(double s);
extern double ipc_barrier_second(double s);
static Barrier barrier(double q, double h2, double stiffness) {
  const double s = q / h2;
  return (Barrier){(stiffness * h2) * ipc_barrier_value(s), stiffness * ipc_barrier_first(s),
                   (stiffness / h2) * ipc_barrier_second(s)};
}

// h(u) = asinh(sqrt(u))². Use the same regular expansion as GenericElastic
// at repeated principal stretches, and differentiate with respect to u.
typedef struct { double value, first, second; } LogStretchShape;
static LogStretchShape log_stretch_shape(double u) {
  if (u < 1e-4) {
    const double A = -1.0 / 3, B = 8.0 / 45, C = -4.0 / 35;
    return (LogStretchShape){u * (1 + u * (A + u * (B + u * C))),
                             1 + u * (2 * A + u * (3 * B + u * 4 * C)),
                             2 * A + u * (6 * B + u * 12 * C)};
  }
  const double h = host_log(__builtin_sqrt(u) + __builtin_sqrt(1 + u));
  const double d1 = h / __builtin_sqrt(u * (1 + u));
  return (LogStretchShape){h * h, d1, (1 - (1 + 2 * u) * d1) / (2 * u * (1 + u))};
}

// Assemble squared strain with the selected trace and log-determinant coefficients.
static double squared_strain_energy(double a, double b, double c, double d, double J,
                                    double logJ, double mu, double w, const Element *e, int derivatives) {
  const double xx = a * a + c * c - 1, xy = a * b + c * d, yy = b * b + d * d - 1;
  const double trace_weight = material_mode == BALANCED_SQUARED_STRAIN ? mu / 2 : 0;
  const double log_weight = material_mode == SQUARED_STRAIN_LOG ? mu : -mu;
  const double energy = w * (xx * xx + 2 * xy * xy + yy * yy + trace_weight * (xx + yy) + log_weight * logJ);
  if (!derivatives) return energy;
  double strain[6][3], log_det[6];
  for (int r = 0; r < 6; r++) {
    const int i = r / 2;
    const double x = e->gx[i], y = e->gy[i];
    const double fx = r % 2 ? c : a, fy = r % 2 ? d : b;
    const double dxx = 2 * fx * x, dxy = fx * y + fy * x, dyy = 2 * fy * y;
    strain[r][0] = dxx;
    strain[r][1] = dxy;
    strain[r][2] = dyy;
    log_det[r] = (r % 2 ? a * y - b * x : d * x - c * y) / J;
    gradient[e->dofs[r]] += w * (2 * (xx * dxx + 2 * xy * dxy + yy * dyy) + trace_weight * (dxx + dyy) + log_weight * log_det[r]);
  }
  for (int r = 0; r < 6; r++) {
    const int i = r / 2;
    const double *dr = strain[r];
    for (int s = 0; s < 6; s++) {
      const int j = s / 2;
      const double *ds = strain[s];
      const double curvature = (r % 2 == s % 2)
        ? e->gx[i] * (xx * e->gx[j] + xy * e->gy[j]) + e->gy[i] * (xy * e->gx[j] + yy * e->gy[j]) : 0;
      const double log_h = -log_det[2 * i + s % 2] * log_det[2 * j + r % 2];
      const double trace_h = r % 2 == s % 2 ? 2 * (e->gx[i] * e->gx[j] + e->gy[i] * e->gy[j]) : 0;
      hessian[e->dofs[r]][e->dofs[s]] += w *
        (2 * (dr[0] * ds[0] + 2 * dr[1] * ds[1] + dr[2] * ds[2]) + 4 * curvature + trace_weight * trace_h + log_weight * log_h);
    }
  }
  return energy;
}

static double elastic_energy(const double *x, const Element *e, double mu, double lambda,
                             int derivatives) {
  double a = 0, b = 0, c = 0, d = 0;
  const int *dofs = e->dofs;
  for (int i = 1; i < 3; i++) {
    double edge_x = x[dofs[2 * i]] - x[dofs[0]], edge_y = x[dofs[2 * i + 1]] - x[dofs[1]];
    a += edge_x * e->gx[i];
    b += edge_x * e->gy[i];
    c += edge_y * e->gx[i];
    d += edge_y * e->gy[i];
  }
  double J = a * d - b * c;
  if (!(J > 0))
    return __builtin_inf();
  double logJ = host_log(J), w = statics ? e->area : e->area * dt * dt;
  if (material_mode == SQUARED_STRAIN_LOG || material_mode == BALANCED_SQUARED_STRAIN || material_mode == SQUARED_STRAIN_NEG_LOG)
    return squared_strain_energy(a, b, c, d, J, logJ, mu, w, e, derivatives);
  double shear = 0.5 * ((a - d) * (a - d) + (b + c) * (b + c));
  const int spectral = material_mode == SPECTRAL_LOG && lambda != 0;
  const double volume_lambda = spectral ? lambda / 2 : lambda, u = shear / (2 * J);
  const LogStretchShape shape = spectral ? log_stretch_shape(u) : (LogStretchShape){0};
  double density = mu * (shear + (J - 1 - logJ)) + 0.5 * volume_lambda * logJ * logJ;
  if (spectral) density += lambda * shape.value;
  double energy = w * density;
  if (!derivatives)
    return energy;
  double L = (volume_lambda * logJ - mu) / J, L2 = (volume_lambda + mu - volume_lambda * logJ) / (J * J), dJ[6], du[6];
  for (int i = 0; i < 3; i++) {
    dJ[2 * i] = d * e->gx[i] - c * e->gy[i];
    dJ[2 * i + 1] = a * e->gy[i] - b * e->gx[i];
    if (spectral) {
      double sx = (a - d) * e->gx[i] + (b + c) * e->gy[i];
      double sy = (b + c) * e->gx[i] - (a - d) * e->gy[i];
      du[2 * i] = (0.5 * sx - u * dJ[2 * i]) / J;
      du[2 * i + 1] = (0.5 * sy - u * dJ[2 * i + 1]) / J;
    }
  }
  for (int r = 0; r < 6; r++) {
    int i = r / 2, y = r % 2;
    double Fgrad = y ? c * e->gx[i] + d * e->gy[i] : a * e->gx[i] + b * e->gy[i];
    gradient[dofs[r]] += w * (mu * Fgrad + L * dJ[r]);
    if (spectral) gradient[dofs[r]] += w * lambda * shape.first * du[r];
    for (int s = 0; s < 6; s++) {
      int j = s / 2;
      double material = y == s % 2 ? mu * (e->gx[i] * e->gx[j] + e->gy[i] * e->gy[j])
                                   : L * (y ? -1 : 1) * cross(e->gx[i], e->gy[i], e->gx[j], e->gy[j]);
      hessian[dofs[r]][dofs[s]] += w * (material + L2 * dJ[r] * dJ[s]);
      if (spectral) {
        const int same_axis = y == s % 2;
        double d2J = same_axis ? 0 : (y ? -1 : 1) * cross(e->gx[i], e->gy[i], e->gx[j], e->gy[j]);
        double d2shear = same_axis ? e->gx[i] * e->gx[j] + e->gy[i] * e->gy[j] : -d2J;
        double d2u = (0.5 * d2shear - u * d2J - du[r] * dJ[s] - du[s] * dJ[r]) / J;
        hessian[dofs[r]][dofs[s]] += w * lambda * (shape.second * du[r] * du[s] + shape.first * d2u);
      }
    }
  }
  return energy;
}

static double contact_energy(const double *x, const int *ids, double h2, double stiffness,
                             int derivatives) {
  int v = ids[0], a = ids[1], b = ids[2];
  double ex = x[2 * b] - x[2 * a], ey = x[2 * b + 1] - x[2 * a + 1];
  double ax = x[2 * v] - x[2 * a], ay = x[2 * v + 1] - x[2 * a + 1], len = ex * ex + ey * ey;
  double t = len ? clamp01((ax * ex + ay * ey) / len) : 0, rx = ax - t * ex, ry = ay - t * ey,
         q = rx * rx + ry * ry;
  if (q >= h2)
    return 0;
  if (!(q > 0))
    return __builtin_inf();
  Barrier B = barrier(q, h2, stiffness);
  if (!derivatives)
    return B.energy;
  int coords[] = {2 * v, 2 * v + 1, 2 * a, 2 * a + 1, 2 * b, 2 * b + 1};
  double weights[] = {1, t - 1, -t}, slopes[] = {0, 1, -1}, dq[6], mixed[6];
  for (int i = 0; i < 3; i++) {
    dq[2 * i] = 2 * weights[i] * rx;
    dq[2 * i + 1] = 2 * weights[i] * ry;
    mixed[2 * i] = 2 * (slopes[i] * rx - weights[i] * ex);
    mixed[2 * i + 1] = 2 * (slopes[i] * ry - weights[i] * ey);
  }
  for (int r = 0; r < 6; r++) {
    gradient[coords[r]] += B.d1 * dq[r];
    for (int s = 0; s < 6; s++) {
      double isotropic = (r % 2 == s % 2) ? 2 * weights[r / 2] * weights[s / 2] : 0;
      double curv = isotropic - (t > 0 && t < 1 ? (mixed[r] * mixed[s]) / (2 * len) : 0);
      hessian[coords[r]][coords[s]] += B.d2 * dq[r] * dq[s] + B.d1 * curv;
    }
  }
  return B.energy;
}

static double evaluate(const double *x, int derivatives) {
  double energy = 0;
  const double load_scale = statics ? 1 : dt * dt;
  for (int i = 0; i < ndof; i++) {
    double m = statics ? 0 : mass[i / 2], delta = x[i] - prediction[i];
    energy += 0.5 * m * delta * delta;
    if (loads[i]) energy -= load_scale * loads[i] * (x[i] - rest[i]);
    if (derivatives) {
      gradient[i] = m * delta - load_scale * loads[i];
      for (int j = 0; j < ndof; j++)
        hessian[i][j] = (j == i) ? m : 0;
    }
  }
  double mu = young / (2 * (1 + poisson)), lambda = (2 * mu * poisson) / (1 - 2 * poisson);
  for (int i = 0; i < nelements; i++)
    energy += elastic_energy(x, &elements[i], mu, lambda, derivatives);
  double h2 = dhat * dhat, stiffness = statics ? kappa : kappa * dt * dt;
  if (ground_collision) {
    for (int i = 1; i < ndof; i += 2) {
      double gap = x[i] - ground;
      if (!(gap > 0))
        return __builtin_inf();
      if (gap >= dhat)
        continue;
      Barrier b = barrier(gap * gap, h2, stiffness);
      energy += b.energy;
      if (derivatives) {
        gradient[i] += 2 * gap * b.d1;
        hessian[i][i] += 4 * gap * gap * b.d2 + 2 * b.d1;
      }
    }
  }
  for (int i = 0; i < ncandidates; i++)
    energy += contact_energy(x, candidates[i], h2, stiffness, derivatives);
  return energy;
}

// Conservative advancement bounds how far a point may travel relative to a
// moving segment. An exhausted bound rejects the candidate Newton trial.
static int trajectory_clear(const double *x, const double *dx, double alpha, const int *ids) {
  int p = 2 * ids[0], a = 2 * ids[1], b = 2 * ids[2];
  double vax = dx[a] - dx[p], vay = dx[a + 1] - dx[p + 1], vbx = dx[b] - dx[p],
         vby = dx[b + 1] - dx[p + 1];
  double speed = max(host_hypot(vax, vay), host_hypot(vbx, vby)), time = 0;
  if (!speed)
    return 1;
  for (int k = 0; k < 64; k++) {
    double ax = x[a] - x[p] + time * vax, ay = x[a + 1] - x[p + 1] + time * vay;
    double bx = x[b] - x[p] + time * vbx, by = x[b + 1] - x[p + 1] + time * vby;
    double ex = bx - ax, ey = by - ay, l2 = ex * ex + ey * ey;
    double t = l2 ? clamp01(-(ax * ex + ay * ey) / l2) : 0;
    double gap = host_hypot(ax + t * ex, ay + t * ey), safe = (0.9 * gap) / speed;
    if (safe >= alpha - time)
      return 1;
    if (time + safe <= time)
      return 0;
    time += safe;
  }
  return 0;
}

static int path_obstruction(const double *x, const double *dx, double alpha) {
  for (int i = 0; i < nelements; i++) {
    Element *e = &elements[i];
    int a = e->ids[0], b = e->ids[1], c = e->ids[2];
    double C = area2(x, a, b, c) / e->det, A = area2(dx, a, b, c) / e->det;
    double B = (cross(dx[2 * b] - dx[2 * a], dx[2 * b + 1] - dx[2 * a + 1], x[2 * c] - x[2 * a],
                      x[2 * c + 1] - x[2 * a + 1]) +
                cross(x[2 * b] - x[2 * a], x[2 * b + 1] - x[2 * a + 1], dx[2 * c] - dx[2 * a],
                      dx[2 * c + 1] - dx[2 * a + 1])) /
               e->det;
    double t = A > 0 ? max(0, min(alpha, -B / (2 * A))) : alpha;
    if (C + t * (B + t * A) <= 1e-10)
      return INVERSION;
  }
  if (ground_collision) {
    for (int i = 1; i < ndof; i += 2)
      if (x[i] + alpha * dx[i] <= ground)
        return GROUND;
  }
  for (int i = 0; i < ncandidates; i++)
    if (!trajectory_clear(x, dx, alpha, candidates[i]))
      return CONTACT;
  return ACCEPTED;
}

static int newton_direction(double *shift) {
  double scale = 1, L[MAX_DOF][MAX_DOF], y[MAX_DOF];
  for (int i = 0; i < nfree; i++)
    scale = max(scale, __builtin_fabs(hessian[free_dofs[i]][free_dofs[i]]));
  *shift = 0;
  for (int attempt = 0; attempt < 20; attempt++) {
    int ok = 1;
    for (int i = 0; i < nfree && ok; i++)
      for (int j = 0; j <= i; j++) {
        double val = hessian[free_dofs[i]][free_dofs[j]];
        for (int k = 0; k < j; k++)
          val -= L[i][k] * L[j][k];
        if (i == j) {
          val += *shift;
          if (!(val > 0) || !__builtin_isfinite(val)) {
            ok = 0;
            break;
          }
          L[i][j] = __builtin_sqrt(val);
        } else
          L[i][j] = val / L[j][j];
      }
    if (!ok) {
      *shift = *shift ? *shift * 10 : scale * 1e-8;
      continue;
    }
    for (int i = 0; i < ndof; i++)
      direction[i] = 0;
    for (int i = 0; i < nfree; i++) {
      double v = -gradient[free_dofs[i]];
      for (int j = 0; j < i; j++)
        v -= L[i][j] * y[j];
      y[i] = v / L[i][i];
    }
    for (int i = nfree - 1; i >= 0; i--) {
      double v = y[i];
      for (int j = i + 1; j < nfree; j++)
        v -= L[j][i] * direction[free_dofs[j]];
      direction[free_dofs[i]] = v / L[i][i];
    }
    return 1;
  }
  return 0;
}

// The upstream backtracking routine calls these adapters on each proposed trial.
// The position buffer remains at the current Newton iterate until acceptance.
double trial_energy(const double *candidate) { return evaluate(candidate, 0); }
int trial_valid(double alpha) { return path_obstruction(position, direction, alpha); }

void record_trial(double alpha, int accepted, int obstruction, double energy) {
  trace_trial(alpha, accepted ? ACCEPTED : (obstruction ? obstruction : DECREASE), energy);
}

extern double polysolve_backtrack(const double *x, const double *dir, int n, double slope,
                                 double energy, double armijo_coefficient, double factor, int trials);

static int solve_step(double *x, double *residual) {
  for (int i = 0; i < ndof; i++)
    prediction[i] = x[i];
  if (!statics) {
    for (int k = 0; k < nfree; k++) {
      int i = free_dofs[k];
      prediction[i] += dt * velocity[i] - (i % 2 ? dt * dt * gravity : 0);
    }
  }
  for (int it = 0; it <= max_newton; it++) {
    double energy = evaluate(x, 1);
    if (!__builtin_isfinite(energy)) {
      *residual = __builtin_nan("");
      return NONFINITE;
    }
    *residual = 0;
    for (int k = 0; k < nfree; k++)
      *residual = max(*residual, __builtin_fabs(gradient[free_dofs[k]]));
    if (*residual <= tolerance)
      return CONVERGED;
    if (it == max_newton)
      return NEWTON_LIMIT;
    double shift;
    if (!newton_direction(&shift))
      return FACTORIZATION;
    double slope = 0;
    for (int i = 0; i < ndof; i++)
      slope += gradient[i] * direction[i];
    if (!__builtin_isfinite(slope) || slope >= 0)
      return NOT_DESCENT;
    trace_iteration(x, direction, energy, *residual, shift, slope);
    const double alpha = polysolve_backtrack(x, direction, ndof, slope, energy, armijo, shrink, max_trials);
    if (!(alpha > 0))
      return SEARCH_LIMIT;
    for (int i = 0; i < ndof; i++)
      x[i] += alpha * direction[i];
  }
  return NEWTON_LIMIT;
}

EXPORT("solve") void solve(int steps) {
  double previous[MAX_DOF];
  const int count = statics ? 1 : steps;
  for (int s = 0; s < count; s++) {
    for (int i = 0; i < ndof; i++)
      previous[i] = position[i];
    double residual;
    int status = solve_step(position, &residual);
    if (!status)
      for (int i = 0; i < ndof; i++)
        velocity[i] = statics ? 0 : (position[i] - previous[i]) / dt;
    trace_step(position, velocity, status, residual, s + 1);
    if (status)
      return;
  }
}
