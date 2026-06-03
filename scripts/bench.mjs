import { spawn, spawnSync } from "node:child_process";
import { readFile, rm, writeFile } from "node:fs/promises";
import { cpus, platform, release, totalmem } from "node:os";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";

const rootPath = fileURLToPath(new URL("..", import.meta.url));
const trials = Number.parseInt(process.env.BENCH_TRIALS || "9", 10);
const warmups = Number.parseInt(process.env.BENCH_WARMUPS || "3", 10);
const pollIntervalMs = Number.parseInt(
	process.env.BENCH_POLL_INTERVAL_MS || "25",
	10,
);
const readyPath = process.env.BENCH_READY_PATH || "/";
const readyText = process.env.BENCH_READY_TEXT || "Product launch portfolio";

const tools = [
	{
		bin: localBin("vite"),
		buildArgs: ["build"],
		devArgs: ["dev", "--host", "127.0.0.1", "--port", "3200"],
		id: "vite",
		label: "Vite",
		port: 3200,
	},
	{
		bin: localBin("rsbuild"),
		buildArgs: ["build"],
		devArgs: ["dev", "--host", "127.0.0.1", "--port", "3201"],
		id: "rsbuild",
		label: "Rsbuild",
		port: 3201,
	},
];

function localBin(name) {
	return join(rootPath, "node_modules", ".bin", name);
}

function displayCommand(tool, args) {
	const binName = tool.id === "rsbuild" ? "rsbuild" : "vite";
	return `node_modules/.bin/${binName} ${args.join(" ")}`;
}

function runSync(command, args) {
	const result = spawnSync(command, args, {
		cwd: rootPath,
		encoding: "utf8",
	});

	return result.status === 0 ? result.stdout.trim() : null;
}

async function packageVersion(name) {
	const packageJsonPath = join(rootPath, "node_modules", name, "package.json");

	try {
		const packageJson = JSON.parse(await readFile(packageJsonPath, "utf8"));
		return packageJson.version;
	} catch {
		return null;
	}
}

function orderedTools(round) {
	return round % 2 === 0 ? tools : [...tools].reverse();
}

function median(values) {
	const sorted = [...values].sort((a, b) => a - b);
	return sorted[Math.floor(sorted.length / 2)];
}

function mean(values) {
	return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function standardDeviation(values) {
	if (values.length < 2) {
		return 0;
	}

	const average = mean(values);
	const variance =
		values.reduce((sum, value) => sum + (value - average) ** 2, 0) /
		(values.length - 1);

	return Math.sqrt(variance);
}

function round(value) {
	return Math.round(value);
}

function summarize(values) {
	return {
		maxMs: round(Math.max(...values)),
		meanMs: round(mean(values)),
		medianMs: round(median(values)),
		minMs: round(Math.min(...values)),
		samplesMs: values.map(round),
		stddevMs: round(standardDeviation(values)),
	};
}

async function cleanDist() {
	await rm(join(rootPath, "dist"), { force: true, recursive: true });
}

function runCommand(command, args) {
	return new Promise((resolve, reject) => {
		const startedAt = new Date().toISOString();
		const start = performance.now();
		const child = spawn(command, args, {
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
				resolve({
					durationMs,
					output,
					startedAt,
				});
			} else {
				reject(
					new Error(
						`Command failed (${command} ${args.join(" ")}):\n${output}`,
					),
				);
			}
		});
	});
}

async function waitForHttp(port, timeoutMs = 30000) {
	const start = performance.now();
	const url = `http://127.0.0.1:${port}${readyPath}`;

	while (performance.now() - start < timeoutMs) {
		try {
			const response = await fetch(url, {
				headers: {
					"cache-control": "no-store",
				},
			});
			const body = await response.text();

			if (response.ok && body.includes(readyText)) {
				return {
					bodyBytes: Buffer.byteLength(body),
					status: response.status,
				};
			}
		} catch {
			// Server is still starting.
		}
		await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
	}

	throw new Error(`Timed out waiting for ${url} to include "${readyText}"`);
}

async function assertPortFree(port) {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), 300);
	let receivedHttpResponse = false;

	try {
		await fetch(`http://127.0.0.1:${port}/`, {
			signal: controller.signal,
		});
		receivedHttpResponse = true;
	} catch (error) {
		if (error.name === "AbortError") {
			throw new Error(
				`Port ${port} did not fail fast; refusing ambiguous sample`,
			);
		}
	} finally {
		clearTimeout(timer);
	}

	if (receivedHttpResponse) {
		throw new Error(`Port ${port} is already serving HTTP before the sample`);
	}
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

function startDevServer(tool) {
	return new Promise((resolve, reject) => {
		const startedAt = new Date().toISOString();
		const start = performance.now();
		const child = spawn(tool.bin, tool.devArgs, {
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
					new Error(
						`Dev server exited early (${tool.bin} ${tool.devArgs.join(" ")}):\n${output}`,
					),
				);
			}
		});

		waitForHttp(tool.port)
			.then((response) => {
				settled = true;
				resolve({
					child,
					durationMs: performance.now() - start,
					output,
					response,
					startedAt,
				});
			})
			.catch(async (error) => {
				await stopProcess(child);
				reject(new Error(`${error.message}\n${output}`));
			});
	});
}

function parseBuildOutput(output, toolId) {
	if (toolId === "rsbuild") {
		const client = output.match(/built in ([\d.]+) s \(client\)/);
		const ssr = output.match(/built in ([\d.]+) s \(ssr\)/);

		return {
			reportedClientMs: client ? round(Number(client[1]) * 1000) : null,
			reportedSsrMs: ssr ? round(Number(ssr[1]) * 1000) : null,
		};
	}

	const vitePhases = Array.from(output.matchAll(/built in ([\d.]+)(m?s)/g)).map(
		(match) => {
			const value = Number(match[1]);
			return match[2] === "s" ? round(value * 1000) : round(value);
		},
	);

	return {
		reportedClientMs: vitePhases[0] ?? null,
		reportedSsrMs: vitePhases[1] ?? null,
	};
}

async function measureBuild(tool, phase, roundNumber, orderIndex) {
	await cleanDist();
	const result = await runCommand(tool.bin, tool.buildArgs);
	const reported = parseBuildOutput(result.output, tool.id);

	return {
		...reported,
		command: displayCommand(tool, tool.buildArgs),
		durationMs: round(result.durationMs),
		metric: "build",
		orderIndex,
		phase,
		round: roundNumber,
		startedAt: result.startedAt,
		tool: tool.id,
		toolLabel: tool.label,
	};
}

async function measureDevReady(tool, phase, roundNumber, orderIndex) {
	await assertPortFree(tool.port);
	const result = await startDevServer(tool);
	await stopProcess(result.child);

	return {
		command: displayCommand(tool, tool.devArgs),
		durationMs: round(result.durationMs),
		metric: "dev-ready",
		orderIndex,
		phase,
		response: result.response,
		round: roundNumber,
		startedAt: result.startedAt,
		tool: tool.id,
		toolLabel: tool.label,
	};
}

async function runMetric(metric, measure) {
	const samples = [];

	for (let round = 0; round < warmups; round += 1) {
		let orderIndex = 0;
		for (const tool of orderedTools(round)) {
			const sample = await measure(tool, "warmup", round + 1, orderIndex);
			samples.push(sample);
			console.log(
				`${metric} warmup ${round + 1}/${warmups} ${tool.label}: ${sample.durationMs} ms`,
			);
			orderIndex += 1;
		}
	}

	for (let round = 0; round < trials; round += 1) {
		let orderIndex = 0;
		for (const tool of orderedTools(round)) {
			const sample = await measure(tool, "measured", round + 1, orderIndex);
			samples.push(sample);
			console.log(
				`${metric} measured ${round + 1}/${trials} ${tool.label}: ${sample.durationMs} ms`,
			);
			orderIndex += 1;
		}
	}

	return samples;
}

function buildSummary(samples) {
	const rows = tools.map((tool) => {
		const buildValues = samples
			.filter(
				(sample) =>
					sample.phase === "measured" &&
					sample.metric === "build" &&
					sample.tool === tool.id,
			)
			.map((sample) => sample.durationMs);
		const devReadyValues = samples
			.filter(
				(sample) =>
					sample.phase === "measured" &&
					sample.metric === "dev-ready" &&
					sample.tool === tool.id,
			)
			.map((sample) => sample.durationMs);

		return {
			build: summarize(buildValues),
			devReady: summarize(devReadyValues),
			tool: tool.label,
			toolId: tool.id,
			trials,
			warmups,
		};
	});

	return {
		buildRatioRsbuildToVite:
			rows.find((row) => row.toolId === "rsbuild").build.medianMs /
			rows.find((row) => row.toolId === "vite").build.medianMs,
		devReadyRatioRsbuildToVite:
			rows.find((row) => row.toolId === "rsbuild").devReady.medianMs /
			rows.find((row) => row.toolId === "vite").devReady.medianMs,
		rows,
	};
}

async function environment() {
	return {
		cpu: cpus()[0]?.model || "unknown",
		gitCommit: runSync("git", ["rev-parse", "--short", "HEAD"]),
		logicalCores: cpus().length,
		node: process.version,
		os: `${platform()} ${release()}`,
		packageManager: `pnpm ${runSync("pnpm", ["--version"]) || "unknown"}`,
		packageVersions: {
			rsbuild: await packageVersion("@rsbuild/core"),
			tanstackReactStart: await packageVersion("@tanstack/react-start"),
			vite: await packageVersion("vite"),
		},
		totalMemoryGb: Math.round((totalmem() / 1024 ** 3) * 10) / 10,
	};
}

function summaryRow(row) {
	return `| ${row.tool} | ${row.devReady.medianMs} ms | ${row.devReady.meanMs} ms | ${row.devReady.stddevMs} ms | ${row.build.medianMs} ms | ${row.build.meanMs} ms | ${row.build.stddevMs} ms |`;
}

function samplesRow(row) {
	return `| ${row.tool} | ${row.devReady.samplesMs.join(", ")} | ${row.build.samplesMs.join(", ")} |`;
}

function ratioText(ratio) {
	return `${ratio.toFixed(2)}x`;
}

function metricInterpretation(name, ratio) {
	const percent = Math.abs(ratio - 1) * 100;

	if (percent < 10) {
		return `${name}: medians are within ${percent.toFixed(1)}%, so this local run should be treated as roughly tied.`;
	}

	if (ratio < 1) {
		return `${name}: Rsbuild median time is ${(100 - ratio * 100).toFixed(1)}% lower than Vite in this local run.`;
	}

	return `${name}: Rsbuild median time is ${(ratio * 100 - 100).toFixed(1)}% higher than Vite in this local run.`;
}

function varianceNotes(report) {
	return report.summary.rows
		.flatMap((row) => [
			{
				metric: "build",
				row,
				value: row.build.stddevMs / row.build.meanMs,
			},
			{
				metric: "dev ready",
				row,
				value: row.devReady.stddevMs / row.devReady.meanMs,
			},
		])
		.filter((item) => item.value >= 0.25)
		.map(
			(item) =>
				`- ${item.row.tool} ${item.metric} has high variance in this run (stddev ${(item.value * 100).toFixed(1)}% of mean). Prefer the median and raw samples over the mean.`,
		);
}

function interpretationMarkdown(report) {
	return [
		`- ${metricInterpretation("Build", report.summary.buildRatioRsbuildToVite)}`,
		`- ${metricInterpretation("Dev ready", report.summary.devReadyRatioRsbuildToVite)}`,
		...varianceNotes(report),
	].join("\n");
}

function benchmarkMarkdown(report) {
	const rows = report.summary.rows.map(summaryRow).join("\n");
	const samples = report.summary.rows.map(samplesRow).join("\n");

	return `# TanStack Start: Vite vs Rsbuild Benchmark

Generated: ${report.generatedAt}

Environment:
- Node: ${report.environment.node}
- Package manager: ${report.environment.packageManager}
- OS: ${report.environment.os}
- CPU: ${report.environment.cpu} (${report.environment.logicalCores} logical cores)
- Memory: ${report.environment.totalMemoryGb} GB
- Vite: ${report.environment.packageVersions.vite || "unknown"}
- Rsbuild: ${report.environment.packageVersions.rsbuild || "unknown"}
- TanStack Start: ${report.environment.packageVersions.tanstackReactStart || "unknown"}

Method:
- Harness command: \`pnpm bench\`.
- Measured commands use local binaries directly: \`node_modules/.bin/vite\` and \`node_modules/.bin/rsbuild\`.
- Warmups per metric/tool: ${warmups}; warmup samples are excluded from summaries.
- Measured trials per metric/tool: ${trials}.
- Tool order alternates each round to reduce fixed-order bias.
- Production build removes \`dist\` before every sample.
- Dev ready measures process spawn to a successful SSR HTTP response from \`${readyPath}\` containing \`${readyText}\`.
- Package manager and build-tool caches are intentionally retained; this is a local warm-cache benchmark, not an official benchmark.

Summary:

| Tool | Dev ready median | Dev ready mean | Dev ready stddev | Build median | Build mean | Build stddev |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
${rows}

Median ratios:
- Rsbuild build time / Vite build time: ${ratioText(report.summary.buildRatioRsbuildToVite)}
- Rsbuild dev-ready time / Vite dev-ready time: ${ratioText(report.summary.devReadyRatioRsbuildToVite)}

Interpretation:

${interpretationMarkdown(report)}

Raw measured samples:

| Tool | Dev ready samples | Build samples |
| --- | --- | --- |
${samples}

Full raw data, including warmups and execution order, is stored in \`benchmark-results.json\`.
`;
}

function readmeBenchmarkSection(report) {
	const rows = report.summary.rows.map(summaryRow).join("\n");
	const samples = report.summary.rows.map(samplesRow).join("\n");

	return `Generated on ${report.generatedAt} with \`pnpm bench\`.

This is a local warm-cache benchmark. It uses ${report.config.warmups} warmup rounds,
${report.config.trials} measured trials, alternating tool order, local CLI binaries,
and an SSR HTTP readiness check.
It is intended to be reproducible for this repository, not to be read as an
official TanStack or Rsbuild performance claim.

Environment:

- Node: ${report.environment.node}
- Package manager: ${report.environment.packageManager}
- OS: ${report.environment.os}
- CPU: ${report.environment.cpu}, ${report.environment.logicalCores} logical cores
- Vite: ${report.environment.packageVersions.vite || "unknown"}
- Rsbuild: ${report.environment.packageVersions.rsbuild || "unknown"}
- TanStack Start: ${report.environment.packageVersions.tanstackReactStart || "unknown"}

| Tool | Dev ready median | Dev ready mean | Dev ready stddev | Build median | Build mean | Build stddev |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
${rows}

Raw measured samples:

| Tool | Dev ready samples | Build samples |
| --- | --- | --- |
${samples}

Interpretation:

${interpretationMarkdown(report)}

Full run details are in [BENCHMARK.md](./BENCHMARK.md) and
[benchmark-results.json](./benchmark-results.json).`;
}

async function updateReadme(report) {
	const startMarker = "<!-- benchmark:start -->";
	const endMarker = "<!-- benchmark:end -->";
	const readmePath = join(rootPath, "README.md");
	const readme = await readFile(readmePath, "utf8");
	const replacement = `${startMarker}\n${readmeBenchmarkSection(report)}\n${endMarker}`;

	if (readme.includes(startMarker) && readme.includes(endMarker)) {
		await writeFile(
			readmePath,
			readme.replace(
				new RegExp(`${startMarker}[\\s\\S]*${endMarker}`),
				replacement,
			),
		);
		return;
	}

	const heading = "## Current benchmark";
	const nextHeading = "\n## Reproduce";
	const headingIndex = readme.indexOf(heading);
	const nextHeadingIndex = readme.indexOf(nextHeading);

	if (headingIndex === -1 || nextHeadingIndex === -1) {
		await writeFile(
			readmePath,
			`${readme.trim()}\n\n${heading}\n\n${replacement}\n`,
		);
		return;
	}

	await writeFile(
		readmePath,
		`${readme.slice(0, headingIndex)}${heading}\n\n${replacement}${readme.slice(nextHeadingIndex)}`,
	);
}

function formatGeneratedFiles() {
	const result = spawnSync(
		localBin("biome"),
		[
			"format",
			"--write",
			"src/lib/benchmark-results.ts",
			"benchmark-results.json",
		],
		{
			cwd: rootPath,
			stdio: "inherit",
		},
	);

	if (result.status !== 0) {
		throw new Error("Failed to format generated benchmark files");
	}
}

function toTs(report) {
	const rows = report.summary.rows.map((row) => ({
		buildMeanMs: row.build.meanMs,
		buildMedianMs: row.build.medianMs,
		buildSamplesMs: row.build.samplesMs,
		devReadyMeanMs: row.devReady.meanMs,
		devReadyMedianMs: row.devReady.medianMs,
		devReadySamplesMs: row.devReady.samplesMs,
		tool: row.tool,
		trials: row.trials,
		warmups: row.warmups,
	}));

	return `export type BenchmarkRow = {
	buildMeanMs: number;
	buildMedianMs: number;
	buildSamplesMs: number[];
	devReadyMeanMs: number;
	devReadyMedianMs: number;
	devReadySamplesMs: number[];
	tool: string;
	trials: number;
	warmups: number;
};

export const benchmarkResults: {
	generatedAt: string;
	note: string;
	rows: BenchmarkRow[];
} = ${JSON.stringify(
		{
			generatedAt: report.generatedAt,
			note: `Local warm-cache benchmark. ${warmups} warmups and ${trials} measured trials per metric/tool; dev ready is process spawn to SSR HTTP response.`,
			rows,
		},
		null,
		2,
	)} as const;
`;
}

const generatedAt = new Date().toISOString();
const allSamples = [];

allSamples.push(...(await runMetric("build", measureBuild)));
allSamples.push(...(await runMetric("dev-ready", measureDevReady)));

const report = {
	config: {
		pollIntervalMs,
		readyPath,
		readyText,
		trials,
		warmups,
	},
	environment: await environment(),
	generatedAt,
	samples: allSamples,
	summary: buildSummary(allSamples),
};

await writeFile(
	join(rootPath, "benchmark-results.json"),
	`${JSON.stringify(report, null, 2)}\n`,
);
await writeFile(join(rootPath, "BENCHMARK.md"), benchmarkMarkdown(report));
await writeFile(join(rootPath, "src/lib/benchmark-results.ts"), toTs(report));
await updateReadme(report);
formatGeneratedFiles();

console.log(
	"\nBenchmark complete. Wrote README.md, BENCHMARK.md, benchmark-results.json, and src/lib/benchmark-results.ts.",
);
