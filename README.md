# tanstack-build-benchmark

Real-world TanStack Start demo used to compare Vite and Rsbuild on the same
application code. The app is a small launch operations workspace with a
dashboard, project list/detail routes, a pipeline view, server functions, SSR,
and an in-app benchmark page.

## Why this exists

TanStack Start now exposes an Rsbuild adapter through
`@tanstack/react-start/plugin/rsbuild`. This repo keeps one app and two build
configs so the comparison stays focused on the bundler mode instead of app
differences.

- `vite.config.ts` uses `@tanstack/react-start/plugin/vite`.
- `rsbuild.config.ts` uses `@tanstack/react-start/plugin/rsbuild`.
- `src/lib/data.ts` and `src/lib/server.ts` provide local fixture-backed server
  functions, so the benchmark is reproducible without external services.

## Current benchmark

<!-- benchmark:start -->
Generated on 2026-06-03T08:41:49.721Z with `pnpm bench`.

This is a local warm-cache benchmark. It uses 3 warmup rounds,
9 measured trials, alternating tool order, local CLI binaries,
and an SSR HTTP readiness check.
It is intended to be reproducible for this repository, not to be read as an
official TanStack or Rsbuild performance claim.

Environment:

- Node: v26.0.0
- Package manager: pnpm 8.15.4
- OS: darwin 23.6.0
- CPU: Apple M1 Pro, 10 logical cores
- Vite: 8.0.16
- Rsbuild: 2.0.10
- TanStack Start: 1.168.19

| Tool | Dev ready median | Dev ready mean | Dev ready stddev | Build median | Build mean | Build stddev |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Vite | 2003 ms | 1981 ms | 221 ms | 1964 ms | 2020 ms | 374 ms |
| Rsbuild | 2117 ms | 2342 ms | 392 ms | 2200 ms | 2218 ms | 311 ms |

Raw measured samples:

| Tool | Dev ready samples | Build samples |
| --- | --- | --- |
| Vite | 1721, 2077, 1780, 2003, 2113, 1720, 2166, 2362, 1884 | 1964, 2188, 2166, 1740, 1685, 1709, 1666, 2786, 2273 |
| Rsbuild | 2076, 2076, 2004, 2579, 3132, 2648, 2117, 1979, 2468 | 2745, 2628, 2262, 2200, 2074, 2093, 2251, 1967, 1743 |

Interpretation:

- Build: Rsbuild median time is 12.0% higher than Vite in this local run.
- Dev ready: medians are within 5.7%, so this local run should be treated as roughly tied.

Full run details are in [BENCHMARK.md](./BENCHMARK.md) and
[benchmark-results.json](./benchmark-results.json).
<!-- benchmark:end -->
## Reproduce

```bash
pnpm install
pnpm bench
```

Optional:

```bash
BENCH_WARMUPS=3 BENCH_TRIALS=9 pnpm bench
pnpm build:vite
pnpm build:rsbuild
pnpm dev:vite
pnpm dev:rsbuild
```

Default dev ports:

- Vite: http://127.0.0.1:3000
- Rsbuild: http://127.0.0.1:3001

## Official example check

Checked on 2026-06-03:

- TanStack published the Rsbuild support announcement:
  https://tanstack.com/blog/start-adds-rsbuild-support
- TanStack Start docs include official Rsbuild setup snippets and the
  `@tanstack/react-start/plugin/rsbuild` entrypoint.
- The TanStack Router repository has many Start examples under
  `examples/react/start-*`, but those examples are still Vite-oriented.
- The Rsbuild repository has generic React examples, but no dedicated TanStack
  Start example was found in its official examples.
- The community repo `chenjiahan/tanstack-start-rsbuild-demo` is a compact
  Rsbuild-only template and was used as the initial configuration reference.

## Commands

```bash
pnpm dev:vite
pnpm dev:rsbuild
pnpm build:vite
pnpm build:rsbuild
pnpm check
pnpm bench
```
