// Scalar-only glue for the original IPC Toolkit barrier functions below.
extern "C" double host_log(double) __attribute__((import_module("env"), import_name("log")));
namespace ipc {
namespace numext {
inline double log(double x) { return host_log(x); }
}
template <typename T> inline T infinity() { return __builtin_huge_val(); }
template <typename T> inline T sqr(T x) { return x * x; }
template <typename F> inline auto select_lazy(F value) { return value(); }
template <typename F, typename... Rest>
inline auto select_lazy(bool condition, F value, Rest... rest)
{
    return condition ? value() : select_lazy(rest...);
}
#define IPC_TOOLKIT_HOST_DEVICE
#include "barrier-functions.inc"
#undef IPC_TOOLKIT_HOST_DEVICE
} // namespace ipc

extern "C" double ipc_barrier_value(double s) { return ipc::barrier(s, 1.0); }
extern "C" double ipc_barrier_first(double s) { return ipc::barrier_first_derivative(s, 1.0); }
extern "C" double ipc_barrier_second(double s) { return ipc::barrier_second_derivative(s, 1.0); }
