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

Generated on 2026-06-03 with `pnpm bench`.

Environment:

- Node: v26.0.0
- OS: darwin 23.6.0
- CPU: Apple M1 Pro, 10 logical cores
- Trials per metric: 3
- Package/tool caches retained, `dist` removed before each production build

| Tool | Dev ready median | Build median | Dev ready trials | Build trials |
| --- | ---: | ---: | --- | --- |
| Vite | 3956 ms | 5209 ms | 4485, 3956, 2173 | 9145, 4368, 5209 |
| Rsbuild | 1955 ms | 2796 ms | 1943, 1955, 2405 | 2628, 2859, 2796 |

Metric definitions:

- Dev ready: wall-clock time from spawning `pnpm exec <tool> dev` until `/`
  returns HTTP 200.
- Build: wall-clock time for `pnpm exec <tool> build`.

The benchmark also writes the same result to `BENCHMARK.md` and updates
`src/lib/benchmark-results.ts`, which feeds the `/benchmark` route.

## Reproduce

```bash
pnpm install
pnpm bench
```

Optional:

```bash
BENCH_TRIALS=5 pnpm bench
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
