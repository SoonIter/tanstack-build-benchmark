# TanStack Start: Vite vs Rsbuild Benchmark

Generated: 2026-06-03T08:02:34.120Z

Environment:
- Node: v26.0.0
- OS: darwin 23.6.0
- CPU: Apple M1 Pro (10 logical cores)
- Trials per metric: 3

Method:
- Production build: wall-clock duration of `pnpm exec <tool> build`.
- Dev startup: wall-clock duration from process spawn to HTTP 200 for `/`.
- Output directory `dist` is removed before each production build.
- Package install and tool caches are retained, so this is a local warm-cache comparison.

| Tool | Dev ready median | Build median | Dev ready trials | Build trials |
| --- | ---: | ---: | --- | --- |
| Vite | 3956 ms | 5209 ms | 4485, 3956, 2173 | 9145, 4368, 5209 |
| Rsbuild | 1955 ms | 2796 ms | 1943, 1955, 2405 | 2628, 2859, 2796 |
