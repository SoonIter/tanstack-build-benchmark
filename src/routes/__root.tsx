import {
	createRootRoute,
	HeadContent,
	Link,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "LaunchOps | TanStack Start Rsbuild Benchmark",
			},
			{
				name: "description",
				content:
					"A real-world TanStack Start project that can run on Vite or Rsbuild and records local benchmark results.",
			},
		],
		links: [
			{
				rel: "stylesheet",
				href: appCss,
			},
		],
	}),
	component: RootComponent,
});

function RootComponent() {
	return (
		<RootDocument>
			<div className="app-shell">
				<aside className="sidebar" aria-label="Primary navigation">
					<div className="brand">
						<span className="brand-mark">LO</span>
						<div>
							<strong>LaunchOps</strong>
							<span>Start dual-bundler demo</span>
						</div>
					</div>
					<nav className="nav-list">
						<Link
							to="/"
							activeOptions={{ exact: true }}
							activeProps={{ className: "is-active" }}
						>
							Dashboard
						</Link>
						<Link
							to="/projects"
							search={{ owner: "all", status: "all" }}
							activeProps={{ className: "is-active" }}
						>
							Projects
						</Link>
						<Link to="/pipeline" activeProps={{ className: "is-active" }}>
							Pipeline
						</Link>
						<Link to="/benchmark" activeProps={{ className: "is-active" }}>
							Benchmark
						</Link>
					</nav>
					<div className="sidebar-note">
						<span>Builder mode</span>
						<strong>Vite or Rsbuild</strong>
					</div>
				</aside>
				<div className="content-shell">
					<Outlet />
				</div>
			</div>
		</RootDocument>
	);
}

function RootDocument({ children }: { children: ReactNode }) {
	return (
		<html lang="en">
			<head>
				<HeadContent />
			</head>
			<body>
				{children}
				<Scripts />
			</body>
		</html>
	);
}
