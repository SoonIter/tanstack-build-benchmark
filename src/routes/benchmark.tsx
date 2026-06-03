import { createFileRoute } from "@tanstack/react-router";
import { benchmarkResults } from "../lib/benchmark-results";

export const Route = createFileRoute("/benchmark")({
	component: Benchmark,
});

function Benchmark() {
	return (
		<main className="page">
			<header className="page-header">
				<div>
					<p className="eyebrow">Local benchmark</p>
					<h1>Vite vs Rsbuild</h1>
				</div>
				<div className="header-meta">
					<span>Last run</span>
					<strong>{benchmarkResults.generatedAt}</strong>
				</div>
			</header>
			<section className="panel">
				<div className="table-wrap">
					<table>
						<thead>
							<tr>
								<th>Tool</th>
								<th>Dev ready median</th>
								<th>Dev ready mean</th>
								<th>Build median</th>
								<th>Build mean</th>
								<th>Trials</th>
							</tr>
						</thead>
						<tbody>
							{benchmarkResults.rows.map((row) => (
								<tr key={row.tool}>
									<td>{row.tool}</td>
									<td>{row.devReadyMedianMs} ms</td>
									<td>{row.devReadyMeanMs} ms</td>
									<td>{row.buildMedianMs} ms</td>
									<td>{row.buildMeanMs} ms</td>
									<td>{row.trials}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
				<p className="muted">{benchmarkResults.note}</p>
				<div className="samples-grid">
					{benchmarkResults.rows.map((row) => (
						<article className="update-card" key={`${row.tool}-samples`}>
							<span>{row.tool}</span>
							<strong>Raw samples</strong>
							<p>Dev ready: {row.devReadySamplesMs.join(", ")} ms</p>
							<p>Build: {row.buildSamplesMs.join(", ")} ms</p>
						</article>
					))}
				</div>
			</section>
		</main>
	);
}
