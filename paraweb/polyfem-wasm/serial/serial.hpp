// Scheduling adapter for a single Web Worker. Pinned upstream kernels see one
// unsplit range and at most one thread-local accumulator.
#pragma once
#include <algorithm>
#include <cstddef>
#include <functional>
#include <optional>
#include <type_traits>
#include <utility>
namespace tbb {
struct split {};
struct auto_partitioner {};
struct affinity_partitioner {};
struct simple_partitioner {};
template<class I> struct blocked_range {
    I first, last;
    blocked_range(I first, I last, std::size_t = 1) : first(first), last(last) {}
    I begin() const { return first; }
    I end() const { return last; }
    bool empty() const { return !(first < last); }
    std::size_t size() const { return last - first; }
};
template<class I> struct blocked_range2d {
    blocked_range<I> r, c;
    blocked_range2d(I a, I b, I d, I e) : r(a,b), c(d,e) {}
    const auto& rows() const { return r; }
    const auto& cols() const { return c; }
    bool empty() const { return r.empty() || c.empty(); }
};
template<class I, class F> void parallel_for(I a, I b, F&& f) {
    for (; a < b; ++a) f(a);
}
template<class R, class F, class... P>
auto parallel_for(const R& r, F&& f, const P&...) -> decltype(r.empty(), void()) {
    if (!r.empty()) f(r);
}
template<class R, class V, class Body, class Join, class... P>
V parallel_reduce(const R& r, V init, Body&& body, Join&&, const P&...) {
    return r.empty() ? init : body(r, std::move(init));
}
template<class R, class Body> void parallel_reduce(const R& r, Body& b) {
    if (!r.empty()) b(r);
}
template<class I, class F> void parallel_for_each(I a, I b, F f) { std::for_each(a,b,f); }
template<class... A> void parallel_sort(A&&... args) { std::sort(std::forward<A>(args)...); }

template<class T> class enumerable_thread_specific {
    std::function<T()> create;
    std::optional<T> data;
public:
    using value_type = T;
    using iterator = T*;
    using const_iterator = const T*;
    enumerable_thread_specific() : create([]{ return T(); }) {}
    explicit enumerable_thread_specific(const T& initial) : create([initial]{ return initial; }) {}
    template<class F, typename = std::enable_if_t<std::is_invocable_r_v<T, F>>>
    explicit enumerable_thread_specific(F f) : create(std::move(f)) {}
    template<class A, class B, class... Args>
    enumerable_thread_specific(A a, B b, Args... args) : create([=]{ return T(a,b,args...); }) {}
    T& local() { if (!data) data.emplace(create()); return *data; }
    T& local(bool& exists) { exists = bool(data); return local(); }
    bool empty() const { return !data; }
    std::size_t size() const { return data ? 1 : 0; }
    T* begin() { return data ? &*data : nullptr; }
    T* end() { return data ? &*data+1 : nullptr; }
    const T* begin() const { return data ? &*data : nullptr; }
    const T* end() const { return data ? &*data+1 : nullptr; }
    auto cbegin() const { return begin(); }
    auto cend() const { return end(); }
    template<class F> T combine(F&&) const { return data ? *data : create(); }
    void clear() { data.reset(); }
};
template<class T> using combinable = enumerable_thread_specific<T>;
struct global_control {
    enum parameter {max_allowed_parallelism};
    global_control(parameter,std::size_t) {}
    static std::size_t active_value(parameter) { return 1; }
};
namespace info { inline int default_concurrency() { return 1; } }
namespace this_task_arena {
    inline int max_concurrency() { return 1; }
    inline int current_thread_index() { return 0; }
}
struct task_arena {
    static constexpr int automatic = -1, not_initialized = -2;
    explicit task_arena(int = automatic) {}
    template<class F> decltype(auto) execute(F&& f) { return f(); }
    void initialize() {}
    void terminate() {}
    int max_concurrency() const { return 1; }
};
struct task_scheduler_observer {
    task_scheduler_observer() = default;
    explicit task_scheduler_observer(task_arena&) {}
    virtual ~task_scheduler_observer() = default;
    virtual void on_scheduler_entry(bool) {}
    virtual void on_scheduler_exit(bool) {}
    void observe(bool = true) {}
};
namespace task_scheduler_init { inline int default_num_threads() { return 1; } }
}
