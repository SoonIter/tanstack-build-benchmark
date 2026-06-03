export type BenchmarkRow = {
	buildMedianMs: number;
	devReadyMedianMs: number;
	tool: string;
	trials: number;
};

export const benchmarkResults: {
	generatedAt: string;
	note: string;
	rows: BenchmarkRow[];
} = {
	generatedAt: "2026-06-03T08:02:34.127Z",
	note: "Local warm-cache benchmark. Dev ready is measured from process spawn to HTTP 200 for the dashboard route.",
	rows: [
		{
			buildMedianMs: 5209,
			devReadyMedianMs: 3956,
			tool: "Vite",
			trials: 3,
		},
		{
			buildMedianMs: 2796,
			devReadyMedianMs: 1955,
			tool: "Rsbuild",
			trials: 3,
		},
	],
} as const;
