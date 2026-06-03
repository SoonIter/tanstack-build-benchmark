import { createFileRoute } from "@tanstack/react-router";
import { fetchPipeline } from "../lib/server";

export const Route = createFileRoute("/pipeline")({
	loader: () => fetchPipeline(),
	component: Pipeline,
});

function Pipeline() {
	const pipeline = Route.useLoaderData();

	return (
		<main className="page">
			<header className="page-header">
				<div>
					<p className="eyebrow">Delivery control</p>
					<h1>Pipeline</h1>
				</div>
				<div className="header-meta">
					<span>Cycle target</span>
					<strong>{pipeline.cycleTarget}</strong>
				</div>
			</header>
			<section className="kanban">
				{pipeline.columns.map((column) => (
					<article className="panel" key={column.stage}>
						<div className="panel-heading">
							<div>
								<p className="eyebrow">{column.count} projects</p>
								<h2>{column.stage}</h2>
							</div>
						</div>
						<div className="stack-list">
							{column.projects.map((project) => (
								<a
									className="project-row"
									href={`/projects/${project.id}`}
									key={project.id}
								>
									<span className={`status-dot ${project.status}`} />
									<div>
										<strong>{project.name}</strong>
										<span>
											{project.owner} - {project.dueDate}
										</span>
									</div>
									<b>{project.health}%</b>
								</a>
							))}
						</div>
					</article>
				))}
			</section>
		</main>
	);
}
