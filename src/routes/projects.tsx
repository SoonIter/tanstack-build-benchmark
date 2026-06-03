import { createFileRoute, Link, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/projects")({
	component: ProjectsLayout,
});

function ProjectsLayout() {
	return (
		<main className="page">
			<header className="page-header">
				<div>
					<p className="eyebrow">Portfolio</p>
					<h1>Projects</h1>
				</div>
				<Link className="button-link" to="/pipeline">
					Pipeline view
				</Link>
			</header>
			<Outlet />
		</main>
	);
}
