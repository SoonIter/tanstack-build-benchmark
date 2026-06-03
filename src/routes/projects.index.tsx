import { createFileRoute, Link } from "@tanstack/react-router";
import type { ProjectFilter, ProjectStatus } from "../lib/data";
import { fetchProjects } from "../lib/server";

const statuses: Array<{ label: string; value: ProjectStatus | "all" }> = [
	{ label: "All", value: "all" },
	{ label: "Active", value: "active" },
	{ label: "At risk", value: "at-risk" },
	{ label: "Blocked", value: "blocked" },
	{ label: "Planning", value: "planning" },
];

export const Route = createFileRoute("/projects/")({
	validateSearch: (search): ProjectFilter => ({
		status: normalizeStatus(search.status),
		owner: typeof search.owner === "string" ? search.owner : "all",
	}),
	loaderDeps: ({ search }) => search,
	loader: ({ deps }) => fetchProjects({ data: deps }),
	component: ProjectsIndex,
});

function ProjectsIndex() {
	const { filters, owners, projects } = Route.useLoaderData();

	return (
		<section className="panel">
			<div className="filters">
				<fieldset className="segmented">
					<legend className="sr-only">Filter by status</legend>
					{statuses.map((status) => (
						<Link
							className={
								filters.status === status.value ? "is-selected" : undefined
							}
							key={status.value}
							search={{ owner: filters.owner, status: status.value }}
							to="/projects"
						>
							{status.label}
						</Link>
					))}
				</fieldset>
				<div className="owner-filter">
					<span>Owner</span>
					<select
						aria-label="Owner filter"
						defaultValue={filters.owner}
						onChange={(event) => {
							window.location.href = `/projects?status=${filters.status}&owner=${encodeURIComponent(event.target.value)}`;
						}}
					>
						<option value="all">All owners</option>
						{owners.map((owner) => (
							<option key={owner} value={owner}>
								{owner}
							</option>
						))}
					</select>
				</div>
			</div>

			<div className="table-wrap">
				<table>
					<thead>
						<tr>
							<th>Project</th>
							<th>Status</th>
							<th>Owner</th>
							<th>Stage</th>
							<th>Health</th>
							<th>Due</th>
						</tr>
					</thead>
					<tbody>
						{projects.map((project) => (
							<tr key={project.id}>
								<td>
									<Link
										to="/projects/$projectId"
										params={{ projectId: project.id }}
									>
										{project.name}
									</Link>
									<small>{project.segment}</small>
								</td>
								<td>
									<span className={`badge ${project.status}`}>
										{project.statusLabel}
									</span>
								</td>
								<td>{project.owner}</td>
								<td>{project.stage}</td>
								<td>{project.health}%</td>
								<td>{project.dueDate}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</section>
	);
}

function normalizeStatus(value: unknown): ProjectFilter["status"] {
	if (
		value === "active" ||
		value === "at-risk" ||
		value === "blocked" ||
		value === "planning"
	) {
		return value;
	}
	return "all";
}
