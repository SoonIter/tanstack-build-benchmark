import { createFileRoute, Link } from "@tanstack/react-router";
import { fetchProject } from "../lib/server";

export const Route = createFileRoute("/projects/$projectId")({
	loader: ({ params }) => fetchProject({ data: params.projectId }),
	component: ProjectDetail,
});

function ProjectDetail() {
	const project = Route.useLoaderData();

	if (!project) {
		return (
			<section className="panel empty-state">
				<h2>Project not found</h2>
				<Link to="/projects" search={{ owner: "all", status: "all" }}>
					Back to projects
				</Link>
			</section>
		);
	}

	return (
		<section className="detail-grid">
			<article className="panel span-2">
				<div className="panel-heading">
					<div>
						<p className="eyebrow">{project.segment}</p>
						<h2>{project.name}</h2>
					</div>
					<span className={`badge ${project.status}`}>
						{project.statusLabel}
					</span>
				</div>
				<p className="lead">{project.summary}</p>
				<div className="detail-metrics">
					<Metric label="Owner" value={project.owner} />
					<Metric label="Stage" value={project.stage} />
					<Metric label="Health" value={`${project.health}%`} />
					<Metric label="Due date" value={project.dueDate} />
				</div>
			</article>

			<article className="panel">
				<p className="eyebrow">Budget</p>
				<h2>{project.budget.used}</h2>
				<p>
					{project.budget.remaining} remaining of {project.budget.total}
				</p>
				<meter min="0" max="100" value={project.budget.percentUsed} />
			</article>

			<article className="panel">
				<p className="eyebrow">Next decision</p>
				<h2>{project.nextDecision}</h2>
				<p>{project.risk}</p>
			</article>

			<article className="panel span-2">
				<div className="panel-heading">
					<div>
						<p className="eyebrow">Milestones</p>
						<h2>Execution plan</h2>
					</div>
				</div>
				<ol className="timeline">
					{project.milestones.map((milestone) => (
						<li key={milestone.name}>
							<span>{milestone.date}</span>
							<strong>{milestone.name}</strong>
							<p>{milestone.status}</p>
						</li>
					))}
				</ol>
			</article>
		</section>
	);
}

function Metric(props: { label: string; value: string | number }) {
	return (
		<div>
			<span>{props.label}</span>
			<strong>{props.value}</strong>
		</div>
	);
}
