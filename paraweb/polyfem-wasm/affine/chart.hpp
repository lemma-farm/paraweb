// Included inside namespace affine, after Mesh is defined.
// In the current tangent space E = grad_x d. Use a linear translation at
// the centroid, or pivot about the first pin, if present. At a shared vertex
// take the rest-area weighted least-squares fit of the local displacements.
using Mat = Eigen::Matrix2d;
using Pt = Eigen::Vector2d;
bool curved() { return mesh.method>=Exponential; }
Vec accepted_position;
const Vec &endpoint() { return accepted_position; }

// Nonlinear part P(Z)-I-Z. All nonlinear choices have the same second jet.
// The reference uses the real 2x2 Cayley-Hamilton formula, including a
// removable singularity at repeated eigenvalues.
Mat remainder(const Mat &z) {
    if(mesh.method!=Exponential) {
        const Method method=mesh.method;
        const int degree=method==Taylor8?8:method==Taylor4||method==Scale64?4:2;
        const int squares=method==Scale16||method==Scale64?4:method==Poly8||method==PathOnly?2:0;
        Mat u=z/double(method==Cube?3:(1<<squares)), term=.5*u*u, r=term;
        for(int i=3;i<=degree;++i) {
            term=(term*u)/i;
            r+=term;
        }
        // (I+h)^3 = I+3h+3h²+h³. Keep just the nonlinear part.
        if(method==Cube) {
            const Mat h=u+r, h2=h*h;
            return 3*r+3*h2+h2*h;
        }
        // Scaling and squaring without subtracting nearly equal identities.
        for(int i=0;i<squares;++i) {
            const Mat h=u+r;
            r=2*r+h*h;
            u*=2;
        }
        return r;
    }
    const double m=.5*z.trace(), h=.5*(z(0,0)-z(1,1));
    const double disc=h*h+z(0,1)*z(1,0), a=std::sqrt(std::abs(disc));
    const Mat I=Mat::Identity();
    double c,s;
    if(disc>0 && a>.5) {
        const double p=std::exp(m+a), n=std::exp(m-a);
        c=.5*(p+n);
        s=.5*(p-n)/a;
    } else {
        const double scale=std::exp(m);
        c=scale*(disc>0?std::cosh(a):std::cos(a));
        s=scale*(a==0?1:(disc>0?std::sinh(a):std::sin(a))/a);
    }
    // Avoid losing the quadratic term to cancellation near the origin.
    if(z.cwiseAbs().maxCoeff()<1e-3) {
        Mat p=.5*z*z, r=p;
        for(int j=3;j<=6;++j) { p=(p*z)/j; r+=p; }
        return r;
    }
    return (c-1-m)*I+(s-1)*(z-m*I);
}

// For each component a, sum_i g_ia w_iT (E (d_i-d_pivot))_a.
// Symmetrize its coefficient matrix to obtain the pullback Hessian term.
// The chart is frozen at x throughout this search. DR(0) = identity.
void pullback(Problem &obj,const Vec &x,const Vec &g,Problem::THessian &H,bool exact) {
    if(!mesh.ready) mesh.initialize(obj,x.size());
    if(!curved()) return;
    mesh.update(obj,x);
    if(!exact || mesh.method==PathOnly || mesh.method==Straight) return; // keep upstream fallback metrics
    ++stats.corrections;
    for(const Element &e:mesh.elements) {
        Pt f[3],total=Pt::Zero();
        int ix[3][2];
        for(int i=0;i<3;++i) {
            const Node &n=mesh.nodes[e.id[i]];
            ix[i][0]=n.freeX; ix[i][1]=n.freeY;
            for(int a=0;a<2;++a)
                f[i][a]=ix[i][a]<0?0:e.share[i]*g[ix[i][a]];
            total+=f[i];
        }
        for(int k=0;k<3;++k) {
            const Pt v=.5*(f[k]-e.pivot[k]*total);
            for(int j=0;j<3;++j) for(int a=0;a<2;++a) for(int b=0;b<2;++b) {
                const int u=ix[j][a],w=ix[k][b];
                if(u<0 || w<0) continue;
                const double c=v[a]*(b==0?e.gx[j]:e.gy[j]);
                H.coeffRef(u,w)+=c;
                H.coeffRef(w,u)+=c;
            }
        }
    }
    H.makeCompressed();
}

Vec retract(const Vec &d,double step) {
    Vec delta=step*d;
    if(mesh.method==Straight) return delta;
    for(const Element &e:mesh.elements) {
        Mat z=Mat::Zero();
        Pt origin=Pt::Zero();
        for(int j=0;j<3;++j) {
            const Node &n=mesh.nodes[e.id[j]];
            origin+=e.pivot[j]*Pt(n.x,n.y);
            const Pt v(n.freeX<0?0:d[n.freeX],n.freeY<0?0:d[n.freeY]);
            z+=v*Pt(e.gx[j],e.gy[j]).transpose();
        }
        const Mat r=remainder(step*z);
        for(int i=0;i<3;++i) {
            const Node &n=mesh.nodes[e.id[i]];
            const Pt v=e.share[i]*r*(Pt(n.x,n.y)-origin);
            if(n.freeX>=0) delta[n.freeX]+=v.x();
            if(n.freeY>=0) delta[n.freeY]+=v.y();
        }
    }
    return delta;
}

// Every alpha has a different endpoint and hence a different CCD query.
// The actual move is a straight chord to this endpoint. Never reuse
// collision candidates or an admissible fraction from another trial.
const char *candidate(Problem &obj,const Vec &x,const Vec &d,double step,Vec &trial,double &energy) {
    const Vec delta=retract(d,step);
    trial=x+delta;
    if(!trial.allFinite() || mesh.area_bound(trial-x)<1) return "area or overflow";
    if(!obj.is_step_valid(x,trial) || !std::isfinite(obj(trial))) return "invalid or nonfinite";
    obj.line_search_begin(x,trial);
    const char *reason=nullptr;
    if(!(obj.max_step_size(x,trial)>=1)) reason="CCD bound";
    else {
        try {
            obj.solution_changed(trial);
            if(!obj.is_step_valid(x,trial) || !std::isfinite(energy=obj(trial))) reason="invalid or nonfinite";
        } catch(const std::runtime_error &) { reason="constraint update"; }
    }
    obj.line_search_end();
    return reason;
}
void accept(const Vec &position) { accepted_position=position; }
