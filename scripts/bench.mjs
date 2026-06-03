import { spawn } from "node:child_process";
import { rm, writeFile } from "node:fs/promises";
import { cpus, platform, release } from "node:os";
import { join } from "node:path";
import { performance } from "node:perf_hooks";

const root = new URL("..", import.meta.url);
const rootPath = root.pathname;
const trials = Number.parseInt(process.env.BENCH_TRIALS || "3", 10);

const tools = [
	{
		buildArgs: ["exec", "vite", "build"],
		devArgs: ["exec", "vite", "dev", "--host", "127.0.0.1", "--port", "3200"],
		label: "Vite",
		port: 3200,
	},
	{
		buildArgs: ["exec", "rsbuild", "build"],
		devArgs: [
			"exec",
			"rsbuild",
			"dev",
			"--host",
			"127.0.0.1",
			"--port",
			"3201",
		],
		label: "Rsbuild",
		port: 3201,
	},
];

function median(values) {
	const sorted = [...values].sort((a, b) => a - b);
	return sorted[Math.floor(sorted.length / 2)];
}

function round(value) {
	return Math.round(value);
}

async function cleanDist() {
	await rm(join(rootPath, "dist"), { force: true, recursive: true });
}

function runCommand(args) {
	return new Promise((resolve, reject) => {
		const start = performance.now();
		const child = spawn("pnpm", args, {
			cwd: rootPath,
			env: {
				...process.env,
				CI: "1",
				FORCE_COLOR: "0",
				NO_COLOR: "1",
			},
			stdio: ["ignore", "pipe", "pipe"],
		});
		let output = "";

		child.stdout.on("data", (chunk) => {
			output += chunk.toString();
		});
		child.stderr.on("data", (chunk) => {
			output += chunk.toString();
		});
		child.on("error", reject);
		child.on("close", (code) => {
			const durationMs = performance.now() - start;
			if (code === 0) {
				resolve({ durationMs, output });
			} else {
				reject(new Error(`Command failed (${args.join(" ")}):\n${output}`));
			}
		});
	});
}

async function waitForHttp(port, timeoutMs = 30000) {
	const start = performance.now();
	const url = `http://127.0.0.1:${port}/`;

	while (performance.now() - start < timeoutMs) {
		try {
			const response = await fetch(url);
			if (response.status >= 200 && response.status < 500) {
				await response.arrayBuffer();
				return;
			}
		} catch {
			// Server is still starting.
		}
		await new Promise((resolve) => setTimeout(resolve, 100));
	}

	throw new Error(`Timed out waiting for ${url}`);
}

async function stopProcess(child) {
	if (child.exitCode !== null) {
		return;
	}

	child.kill("SIGTERM");
	await Promise.race([
		new Promise((resolve) => child.once("close", resolve)),
		new Promise((resolve) =>
			setTimeout(() => {
				child.kill("SIGKILL");
				resolve();
			}, 5000),
		),
	]);
}

function startDevServer(args, port) {
	return new Promise((resolve, reject) => {
		const start = performance.now();
		const child = spawn("pnpm", args, {
			cwd: rootPath,
			env: {
				...process.env,
				CI: "1",
				FORCE_COLOR: "0",
				NO_COLOR: "1",
			},
			stdio: ["ignore", "pipe", "pipe"],
		});
		let output = "";
		let settled = false;

		child.stdout.on("data", (chunk) => {
			output += chunk.toString();
		});
		child.stderr.on("data", (chunk) => {
			output += chunk.toString();
		});
		child.on("error", reject);
		child.on("close", (code) => {
			if (!settled && code !== 0) {
				reject(
					new Error(`Dev server exited early (${args.join(" ")}):\n${output}`),
				);
			}
		});

		waitForHttp(port)
			.then(() => {
				settled = true;
				resolve({
					child,
					durationMs: performance.now() - start,
					output,
				});
			})
			.catch(async (error) => {
				await stopProcess(child);
				reject(new Error(`${error.message}\n${output}`));
			});
	});
}

async function benchmarkTool(tool) {
	const buildTimes = [];
	const devReadyTimes = [];

	for (let index = 0; index < trials; index += 1) {
		await cleanDist();
		const build = await runCommand(tool.buildArgs);
		buildTimes.push(build.durationMs);
		console.log(
			`${tool.label} build ${index + 1}/${trials}: ${round(build.durationMs)} ms`,
		);
	}

	for (let index = 0; index < trials; index += 1) {
		const dev = await startDevServer(tool.devArgs, tool.port);
		devReadyTimes.push(dev.durationMs);
		console.log(
			`${tool.label} dev ready ${index + 1}/${trials}: ${round(dev.durationMs)} ms`,
		);
		await stopProcess(dev.child);
	}

	return {
		buildMedianMs: round(median(buildTimes)),
		buildTimes: buildTimes.map(round),
		devReadyMedianMs: round(median(devReadyTimes)),
		devReadyTimes: devReadyTimes.map(round),
		tool: tool.label,
		trials,
	};
}

function toMarkdown(results) {
	const rows = results
		.map(
			(row) =>
				`| ${row.tool} | ${row.devReadyMedianMs} ms | ${row.buildMedianMs} ms | ${row.devReadyTimes.join(", ")} | ${row.buildTimes.join(", ")} |`,
		)
		.join("\n");

	return `# TanStack Start: Vite vs Rsbuild Benchmark

Generated: ${new Date().toISOString()}

Environment:
- Node: ${process.version}
- OS: ${platform()} ${release()}
- CPU: ${cpus()[0]?.model || "unknown"} (${cpus().length} logical cores)
- Trials per metric: ${trials}

Method:
- Production build: wall-clock duration of \`pnpm exec <tool> build\`.
- Dev startup: wall-clock duration from process spawn to HTTP 200 for \`/\`.
- Output directory \`dist\` is removed before each production build.
- Package install and tool caches are retained, so this is a local warm-cache comparison.

| Tool | Dev ready median | Build median | Dev ready trials | Build trials |
| --- | ---: | ---: | --- | --- |
${rows}
`;
}

function toTs(results) {
	const rows = results.map((row) => ({
		buildMedianMs: row.buildMedianMs,
		devReadyMedianMs: row.devReadyMedianMs,
		tool: row.tool,
		trials: row.trials,
	}));

	return `export type BenchmarkRow = {
  buildMedianMs: number
  devReadyMedianMs: number
  tool: string
  trials: number
}

export const benchmarkResults: {
  generatedAt: string
  note: string
  rows: BenchmarkRow[]
} = ${JSON.stringify(
		{
			generatedAt: new Date().toISOString(),
			note: "Local warm-cache benchmark. Dev ready is measured from process spawn to HTTP 200 for the dashboard route.",
			rows,
		},
		null,
		2,
	)} as const
`;
}

const results = [];

for (const tool of tools) {
	results.push(await benchmarkTool(tool));
}

await writeFile(join(rootPath, "BENCHMARK.md"), toMarkdown(results));
await writeFile(join(rootPath, "src/lib/benchmark-results.ts"), toTs(results));

console.log(
	"\nBenchmark complete. Wrote BENCHMARK.md and src/lib/benchmark-results.ts.",
);
