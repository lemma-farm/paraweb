// Independent 2D reference for the pinned apex. Coordinates X and q are
// divided by rest height H, and time is divided by H. Speeds are unchanged.
#include <cassert>
#include <cmath>
#include <iomanip>
#include <iostream>
#include <random>
#include <array>
#include <fstream>
#include <vector>

// The optional preview file contains accepted states up to the first turn.
// Thin long trajectories by powers of two, retaining the actual step index.
std::ofstream preview;

struct State {
    double x, logq, u, v, t;
    State step(const State &r, double h) const {
        return {x+h*r.x, logq+h*r.logq, u+h*r.u, v+h*r.v, t+h*r.t};
    }
};

struct Apex {
    bool balanced; // corrected squared strain, or neo-Hookean with μ=5 and λ=0
    double g() const { return balanced ? 1 : 5; }
    double energy(double x, double q) const {
        const double z = x*x+q*q-1;
        return g()*(0.5*z-std::log(q)) + (balanced ? z*z+2*x*x : 0);
    }
    double tau(double x, double q) const {
        const double qq = g()*(1+1/(q*q)) + (balanced ? 4*x*x+12*q*q-4 : 0);
        return 1/std::sqrt(3*qq);
    }

    // d(t/H) = q ds makes the singular vertical stress regular.
    State field(State a) const {
        const double q = std::exp(a.logq);
        const double c = g() + (balanced ? 4*(a.x*a.x+q*q-1) : 0);
        return {q*a.u, a.v, -3*q*a.x*(c+(balanced ? 4 : 0)), 3*(g()-q*q*c), q};
    }
    State rk4(State a, double h) const {
        const State b = field(a), c = field(a.step(b,h/2));
        const State d = field(a.step(c,h/2)), e = field(a.step(d,h));
        return a.step(b,h/6).step(c,h/3).step(d,h/3).step(e,h/6);
    }
    State turn(double u, double v, double ds) const {
        State a{0,0,u,v,0};
        while (true) {
            State b = rk4(a, ds);
            assert(b.t < 2);
            if (b.v >= 0) break;
            a = b;
        }
        double lo = 0, hi = ds;
        for (int j = 0; j < 42; ++j) {
            const double mid = (lo+hi)/2;
            if (rk4(a,mid).v < 0) lo = mid;
            else hi = mid;
        }
        State b = rk4(a,hi);
        const double loss = (u*u+v*v-b.u*b.u)/6 - energy(b.x, std::exp(b.logq));
        assert(std::abs(loss) < 1e-8);
        return b;
    }

    // Full 2x2 implicit Euler root at each physical step. The two velocities
    // are updated by the impulse, avoiding cancellation for very small h.
    double minimum(double u, double v, double h) const {
        const double d = balanced ? 4 : 0, a = 3*h*h;
        double x = 0, q = 1;
        std::vector<std::array<double,3>> samples;
        unsigned n = 0, stride = 1;
        while (v < 0) {
            const double b = x + h*u, p = q + h*v, old = q, oldX = x;
            x = b;
            if (p > q/2) q = p;
            else {
                const double A = 1+a*(g()+d*(x*x+q*q-1));
                const double disc = std::sqrt(p*p + 4*A*a*g());
                q = p < 0 ? 2*a*g()/(disc-p) : (p+disc)/(2*A);
            }
            for (int j = 0; ; ++j) {
                assert(j < 12 && q>0);
                const double c = g()+d*(x*x+q*q-1);
                const double wx = x*(c+d), wq = q*c-g()/q;
                const double rx = x-b+a*wx, ry = q-p+a*wq;
                if (std::abs(rx) < 1e-15 && std::abs(ry) < 1e-15*(q+std::abs(p))) {
                    u -= 3*h*wx;
                    v -= 3*h*wq;
                    // Preserve the force correction even if the predictor
                    // passed the residual test on a tiny step.
                    x = oldX + h*u;
                    q = old + h*v;
                    break;
                }
                const double xx = 1+a*(c+d+2*d*x*x);
                const double yy = 1+a*(c+2*d*q*q+g()/(q*q));
                const double xy = a*2*d*x*q;
                const double det = xx*yy-xy*xy;
                assert(det>0);
                x -= (yy*rx-xy*ry)/det;
                q -= (xx*ry-xy*rx)/det;
            }
            if (preview.is_open()) {
                if (n % stride == 0 || v >= 0) samples.push_back({double(n),oldX,old});
                if (v >= 0) {
                    preview << h;
                    for (const auto &p : samples)
                        preview << ' ' << p[0] << ' ' << p[1] << ' ' << p[2];
                    preview << '\n';
                }
                if (samples.size() == 128) {
                    for (unsigned j = 0; j < 64; ++j) samples[j] = samples[2*j];
                    samples.resize(64);
                    stride *= 2;
                }
                ++n;
            }
            if (v >= 0) return old;
        }
        return q;
    }
};

int main(int argc, char **argv) {
    if (argc > 1) {
        preview.open(argv[1]);
        assert(preview.is_open());
        preview << std::setprecision(10);
    }
    std::mt19937 rng(29281);
    const auto unit = [&] { return (rng()+0.5)/4294967296.; };
    std::cout << std::setprecision(11)
        << "case,r,i,material,width,H,u,v,q,t,tau,at075,at085,at1000\n";
    for (int i = 0; i < 64; ++i) {
        const double angle = 2*std::acos(-1.)*unit(), radius = std::sqrt(unit());
        const double dw = 2*unit()-1, dh = 2*unit()-1;
        for (double r : {0.1, 0.2}) {
            const double H = 1+r*dh, width = 1+r*dw;
            for (bool depth : {true,false}) for (Apex law : {Apex{true},Apex{false}}) {
                const double V = depth ? std::sqrt(6*law.energy(0,.001)) : 1.5*std::sqrt(30.);
                const double u = V*r*radius*std::cos(angle), v = V*(r*radius*std::sin(angle)-1);
                const State a = law.turn(u,v,.001), b = law.turn(u,v,.0005);
                assert(std::abs(a.logq-b.logq)<1e-8 && std::abs(a.t-b.t)<1e-8);
                const double q = std::exp(b.logq), tau = law.tau(b.x,q);
                std::cout << (depth ? "depth" : "kick") << ',' << r << ',' << i << ','
                    << (law.balanced ? "balanced" : "matched") << ',' << width << ',' << H << ','
                    << u << ',' << v << ',' << q << ',' << H*b.t << ',' << H*tau << ','
                    << law.minimum(u,v,.075*tau)/q << ',' << law.minimum(u,v,.085*tau)/q << ','
                    << law.minimum(u,v,3/(1000*std::sqrt(30.)*H))/q << '\n';
            }
        }
    }
}
