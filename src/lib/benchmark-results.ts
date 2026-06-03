export type BenchmarkRow = {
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
} = {
	generatedAt: "2026-06-03T08:41:49.721Z",
	note: "Local warm-cache benchmark. 3 warmups and 9 measured trials per metric/tool; dev ready is process spawn to SSR HTTP response.",
	rows: [
		{
			buildMeanMs: 2020,
			buildMedianMs: 1964,
			buildSamplesMs: [1964, 2188, 2166, 1740, 1685, 1709, 1666, 2786, 2273],
			devReadyMeanMs: 1981,
			devReadyMedianMs: 2003,
			devReadySamplesMs: [1721, 2077, 1780, 2003, 2113, 1720, 2166, 2362, 1884],
			tool: "Vite",
			trials: 9,
			warmups: 3,
		},
		{
			buildMeanMs: 2218,
			buildMedianMs: 2200,
			buildSamplesMs: [2745, 2628, 2262, 2200, 2074, 2093, 2251, 1967, 1743],
			devReadyMeanMs: 2342,
			devReadyMedianMs: 2117,
			devReadySamplesMs: [2076, 2076, 2004, 2579, 3132, 2648, 2117, 1979, 2468],
			tool: "Rsbuild",
			trials: 9,
			warmups: 3,
		},
	],
} as const;
