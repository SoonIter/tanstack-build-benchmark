# TanStack Start: Vite vs Rsbuild Benchmark

Generated: 2026-06-03T08:41:49.721Z

Environment:
- Node: v26.0.0
- Package manager: pnpm 8.15.4
- OS: darwin 23.6.0
- CPU: Apple M1 Pro (10 logical cores)
- Memory: 32 GB
- Vite: 8.0.16
- Rsbuild: 2.0.10
- TanStack Start: 1.168.19

Method:
- Harness command: `pnpm bench`.
- Measured commands use local binaries directly: `node_modules/.bin/vite` and `node_modules/.bin/rsbuild`.
- Warmups per metric/tool: 3; warmup samples are excluded from summaries.
- Measured trials per metric/tool: 9.
- Tool order alternates each round to reduce fixed-order bias.
- Production build removes `dist` before every sample.
- Dev ready measures process spawn to a successful SSR HTTP response from `/` containing `Product launch portfolio`.
- Package manager and build-tool caches are intentionally retained; this is a local warm-cache benchmark, not an official benchmark.

Summary:

| Tool | Dev ready median | Dev ready mean | Dev ready stddev | Build median | Build mean | Build stddev |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Vite | 2003 ms | 1981 ms | 221 ms | 1964 ms | 2020 ms | 374 ms |
| Rsbuild | 2117 ms | 2342 ms | 392 ms | 2200 ms | 2218 ms | 311 ms |

Median ratios:
- Rsbuild build time / Vite build time: 1.12x
- Rsbuild dev-ready time / Vite dev-ready time: 1.06x

Interpretation:

- Build: Rsbuild median time is 12.0% higher than Vite in this local run.
- Dev ready: medians are within 5.7%, so this local run should be treated as roughly tied.

Raw measured samples:

| Tool | Dev ready samples | Build samples |
| --- | --- | --- |
| Vite | 1721, 2077, 1780, 2003, 2113, 1720, 2166, 2362, 1884 | 1964, 2188, 2166, 1740, 1685, 1709, 1666, 2786, 2273 |
| Rsbuild | 2076, 2076, 2004, 2579, 3132, 2648, 2117, 1979, 2468 | 2745, 2628, 2262, 2200, 2074, 2093, 2251, 1967, 1743 |

Full raw data, including warmups and execution order, is stored in `benchmark-results.json`.
