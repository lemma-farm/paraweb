#pragma once
#include "hooks.hpp"
#include <algorithm>
#include <array>
#include <cmath>
#include <limits>

// One fresh module per simulation, just like the normal ParaWeb worker.
// The geometry arrives in input order together with PolyFEM's FE permutation.
EM_JS(int, affine_config, (double *p), {
    const data = Module['affineConfig'];
    if (p) HEAPF64.set(data, p / 8);
    return data.length;
});

namespace affine {
struct Counts {
    int hessians=0, factors=0, extra_rhs=0, changed=0, corrections=0, guarded=0, solves=0;
    double ms=0;
} stats;

extern "C" EMSCRIPTEN_KEEPALIVE double affine_stat(int i) {
    double values[]={stats.ms,double(stats.hessians),double(stats.factors),double(stats.extra_rhs),
        double(stats.changed),double(stats.corrections),double(stats.guarded),double(stats.solves)};
    return values[i];
}
void accumulate_time(double elapsed) { stats.ms+=elapsed; ++stats.solves; }

enum Method { Ordinary, Cap, Euclidean, Inverse, Frobenius, Area, Ridge, Hybrid, LocalNorm, Smooth, Fraction, Pressure, Safety,
              Exponential, Quadratic, Poly8, PathOnly, Taylor4, Taylor8, Cube, Scale16, Scale64, Straight,
              ExpFloor, Poly8Floor, Scale64Floor };
struct Node {
    double X,Y,x,y;
    int offset, freeX,freeY;
};
struct Element {
    int id[3];
    double gx[3],gy[3],weight,share[3],pivot[3];
};
struct Mesh {
    Method method=Ordinary;
    double limit=0;
    bool ready=false;
    std::vector<Node> nodes;
    std::vector<Element> elements;

    void initialize(Problem &problem, int size) {
        std::vector<double> in(affine_config(nullptr));
        affine_config(in.data());
        method=static_cast<Method>(int(in[0]));
        limit=in[1];
        ready=true;
        if (method==Ordinary) return;
        // The extra floor is tested on fitted endpoints, without changing
        // either the tangent or its pullback Hessian.
        if (method==ExpFloor) method=Exponential;
        else if (method==Poly8Floor) method=Poly8;
        else if (method==Scale64Floor) method=Scale64;
        else if (method>=Exponential) limit=1-1e-9;
        const int n=int(in[2]), m=int(in[3]);
        // The v1 lift is a permutation plus Dirichlet constants. Recover its
        // linear part once, including nonzero prescribed displacements.
        const Vec zero=problem.playground_field(Vec::Zero(size));
        const Vec tags=problem.playground_field(Vec::LinSpaced(size,1,size))-zero;
        std::vector<int> seen(size,0);
        auto index=[&](int i) {
            const int j=int(std::round(tags[i]))-1;
            if (j < -1 || j >= size || std::abs(tags[i]-j-1)>1e-10)
                throw std::runtime_error("Expected a P1 Dirichlet lift");
            if (j>=0) ++seen[j];
            return j;
        };
        for(int i=0;i<n;++i) {
            const int k=4+3*i, offset=2*int(in[k+2]);
            if (offset<0 || offset+1>=tags.size()) throw std::runtime_error("Invalid FE ordering");
            nodes.push_back({in[k],in[k+1],0,0,offset,index(offset),index(offset+1)});
        }
        for(int count:seen) if(count!=1) throw std::runtime_error("Unexpected free coordinate");
        for(int i=0;i<m;++i) {
            const int k=4+3*n+3*i;
            Element e{};
            for(int j=0;j<3;++j) e.id[j]=int(in[k+j]);
            const Node &a=nodes[e.id[0]], &b=nodes[e.id[1]], &c=nodes[e.id[2]];
            e.weight=0.5*std::abs((b.X-a.X)*(c.Y-a.Y)-(b.Y-a.Y)*(c.X-a.X));
            elements.push_back(e);
        }
        if(method>=Exponential) {
            std::vector<double> areas(n,0);
            for(const Element &e:elements) for(int i:e.id) areas[i]+=e.weight;
            for(Element &e:elements) {
                int pin=-1;
                for(int j=0;j<3;++j) {
                    const Node &v=nodes[e.id[j]];
                    if(pin<0 && v.freeX<0 && v.freeY<0) pin=j;
                    e.share[j]=e.weight/areas[e.id[j]];
                }
                for(int j=0;j<3;++j) e.pivot[j]=pin<0?1./3:double(pin==j);
            }
        }
    }

    // Eliminate the equality constraints exactly. On the current triangle,
    // E = [d1-d0,d2-d0] [x1-x0,x2-x0]^-1 and delta_b = d0 - E A X0.
    // Shared vertices use the same reduced d. Translation is unpenalized.
    void update(Problem &problem,const Vec &x) {
        const Vec u=problem.playground_field(x);
        for(Node &n:nodes) {
            n.x=n.X+u[n.offset];
            n.y=n.Y+u[n.offset+1];
        }
        for(Element &e:elements) {
            const Node &a=nodes[e.id[0]], &b=nodes[e.id[1]], &c=nodes[e.id[2]];
            const double det=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
            if (det==0 || !std::isfinite(det)) throw std::runtime_error("Singular current affine frame");
            e.gx[1]=(c.y-a.y)/det; e.gx[2]=(a.y-b.y)/det; e.gx[0]=-e.gx[1]-e.gx[2];
            e.gy[1]=(a.x-c.x)/det; e.gy[2]=(b.x-a.x)/det; e.gy[0]=-e.gy[1]-e.gy[2];
        }
    }

    // Return the most violated convex constraint and optionally its gradient
    // in the common vertex variables. A pure rotation generator costs zero
    // in the one-sided compression metric.
    double worst(const Vec &d, bool norm, Vec *gradient=nullptr) const {
        double largest=0;
        for(const Element &e:elements) {
            double a=0,b=0,c=0,f=0;
            for(int j=0;j<3;++j) {
                const Node &n=nodes[e.id[j]];
                const double u=n.freeX<0?0:d[n.freeX], v=n.freeY<0?0:d[n.freeY];
                a+=u*e.gx[j]; b+=u*e.gy[j]; c+=v*e.gx[j]; f+=v*e.gy[j];
            }
            const double gap=std::hypot(a-f,b+c);
            const double value=norm?std::sqrt(a*a+b*b+c*c+f*f):(gap-a-f)/2;
            if (value<=largest) continue;
            largest=value;
            if(!gradient) continue;
            // -vv^T for the most compressive eigenvector of sym(E).
            const double p=norm?a/value:gap?((a-f)/gap-1)/2:-1;
            const double q=norm?b/value:gap?(b+c)/(2*gap):0;
            const double r=norm?c/value:q, s=norm?f/value:-1-p;
            gradient->setZero();
            for(int j=0;j<3;++j) {
                const Node &n=nodes[e.id[j]];
                if(n.freeX>=0) (*gradient)[n.freeX]=p*e.gx[j]+q*e.gy[j];
                if(n.freeY>=0) (*gradient)[n.freeY]=r*e.gx[j]+s*e.gy[j];
            }
        }
        return largest;
    }

    // det(I+tE) is quadratic. Stop at the first approach to 1-limit,
    // including the case of two roots and a positive endpoint.
    double area_bound(const Vec &d, Vec *gradient=nullptr) const {
        double t=1;
        for(const Element &e:elements) {
            double a=0,b=0,c=0,f=0;
            for(int j=0;j<3;++j) {
                const Node &n=nodes[e.id[j]];
                const double u=n.freeX<0?0:d[n.freeX], v=n.freeY<0?0:d[n.freeY];
                a+=u*e.gx[j]; b+=u*e.gy[j]; c+=v*e.gx[j]; f+=v*e.gy[j];
            }
            const double linear=a+f, quadratic=a*f-b*c;
            const double hi=quadratic>0?std::clamp(-linear/(2*quadratic),0.,t):t;
            if(limit+hi*(linear+hi*quadratic)>=0) continue;
            double lo=0, upper=hi;
            for(int k=0;k<55;k++) {
                const double mid=(lo+upper)/2;
                if(limit+mid*(linear+mid*quadratic)>0) lo=mid;
                else upper=mid;
            }
            t=lo;
            if(gradient) {
                // Outward derivative of -det(I+E) at first contact with
                // the area floor. Only the violating triangle contributes.
                gradient->setZero();
                for(int j=0;j<3;++j) {
                    const Node &n=nodes[e.id[j]];
                    if(n.freeX>=0) (*gradient)[n.freeX]=-(1+t*f)*e.gx[j]+t*c*e.gy[j];
                    if(n.freeY>=0) (*gradient)[n.freeY]=t*b*e.gx[j]-(1+t*a)*e.gy[j];
                }
            }
        }
        return t;
    }

    double scale(const Vec &d) const {
        if(method==Area || method==Pressure) return area_bound(d);
        if(method==Fraction || method==Safety) {
            double t=area_bound(d);
            const double n=worst(d,true);
            const double max_norm=method==Fraction?2:6;
            if(t*n>max_norm) t=max_norm/n;
            return t;
        }
        const double value=worst(d,method==Frobenius||method==LocalNorm);
        double t=value>limit?limit/value:1;
        if(method==Hybrid) {
            const double rotational=worst(d,true);
            if(rotational>1.5) t=std::min(t,1.5/rotational);
        }
        return t;
    }

    // Sum |T_rest| ||E||_F^2. The trace normalization makes damping
    // independent of uniform scaling of either mesh or of the objective.
    void ridge(const Vec &g, const Problem::THessian &H, polysolve::linear::Solver &solver, Vec &d) const {
        Problem::THessian R(d.size(),d.size());
        for(const Element &e:elements) for(int j=0;j<3;j++) for(int k=0;k<3;k++) {
            const Node &a=nodes[e.id[j]], &b=nodes[e.id[k]];
            const double w=e.weight*(e.gx[j]*e.gx[k]+e.gy[j]*e.gy[k]);
            if(a.freeX>=0&&b.freeX>=0) R.coeffRef(a.freeX,b.freeX)+=w;
            if(a.freeY>=0&&b.freeY>=0) R.coeffRef(a.freeY,b.freeY)+=w;
        }
        const double ratio=worst(d,false)/limit;
        const double lambda=.15*std::min(100.,ratio-1)*H.diagonal().cwiseAbs().sum()/R.diagonal().sum();
        if(!(lambda>0) || !std::isfinite(lambda)) return;
        Problem::THessian A=H+lambda*R;
        A.makeCompressed();
        Vec v(d.size());
        try {
            ++stats.factors;
            solver.analyze_pattern(A,A.rows());
            solver.factorize(A);
            ++stats.extra_rhs;
            solver.solve(-g,v);
            if(v.allFinite() && v.dot(g)<0) { d=v; ++stats.corrections; }
        } catch(const std::runtime_error &) { /* keep the original direction */ }
    }
} mesh;

#include "chart.hpp"

bool filtered=false;
void start_direction() { filtered=false; }

void modify(Problem &obj,const Vec &x,const Vec &g,const Problem::THessian &H,
            polysolve::linear::Solver &solver,Vec &d) {
    filtered=true;
    if(!mesh.ready) mesh.initialize(obj,x.size());
    const Method method=mesh.method;
    if(method==Ordinary || !(g.dot(d)<0)) return;
    if(curved()) { if(method!=Straight) ++stats.changed; return; }
    mesh.update(obj,x);
    const double bound=mesh.scale(d);
    if(bound>=1) return;
    ++stats.changed;
    if(method==Cap || method==Frobenius || method==Area || method==Fraction || method==Safety) {
        d*=bound;
        return;
    }
    const Vec original=d;
    if(method==Ridge) mesh.ridge(g,H,solver,d);
    else {
        Vec row(d.size()), response(d.size());
        // A few active supporting planes, followed by an exact feasible
        // radial safeguard. These are inexact constrained Newton subproblems.
        for(int j=0;j<6;++j) {
            double violation;
            if(method==Pressure) {
                const double t=mesh.area_bound(d,&row);
                if(t>=1-1e-9) break;
                violation=(1-t)*row.dot(d);
                if(!(violation>0)) break;
            } else {
                const double value=mesh.worst(d,method==LocalNorm,&row);
                if(value<=mesh.limit*(1+1e-9)) break;
                double target=mesh.limit;
                if(method==Smooth) target=mesh.limit*std::tanh(value/mesh.limit);
                violation=value-target;
            }
            if(method==Euclidean) response=row;
            else {
                ++stats.extra_rhs;
                solver.solve(row,response);
            }
            const double denominator=row.dot(response);
            if(!(denominator>0) || !response.allFinite()) break;
            d.noalias()-=(violation/denominator)*response;
            ++stats.corrections;
        }
    }
    // A non-SPD Hessian need not define a projection metric.
    if(!d.allFinite() || !(d.dot(g)<0)) {
        d=original*bound;
        ++stats.guarded;
    } else {
        const double t=mesh.scale(d);
        if(t<1) d*=t;
    }
}

void fallback(Problem &obj,const Vec &x,Vec &d) {
    if(filtered) return;
    if(!mesh.ready) mesh.initialize(obj,x.size());
    if(mesh.method==Ordinary) return;
    mesh.update(obj,x);
    if(curved()) return;
    const double t=mesh.scale(d);
    if(t<1) { d*=t; ++stats.changed; }
}
} // namespace affine
