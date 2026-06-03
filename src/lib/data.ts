export type ProjectStatus = "active" | "at-risk" | "blocked" | "planning";

export type ProjectFilter = {
	status: ProjectStatus | "all";
	owner: string;
};

export type Project = {
	id: string;
	name: string;
	segment: string;
	owner: string;
	status: ProjectStatus;
	statusLabel: string;
	stage: "Discovery" | "Build" | "Launch" | "Operate";
	health: number;
	dueDate: string;
	summary: string;
	risk: string;
	nextDecision: string;
	budget: {
		total: number;
		used: number;
	};
	milestones: Array<{
		name: string;
		date: string;
		status: string;
	}>;
	updates: Array<{
		date: string;
		note: string;
	}>;
};

export const projects: Project[] = [
	{
		id: "atlas-checkout",
		name: "Atlas checkout rebuild",
		segment: "Commerce",
		owner: "Nina Park",
		status: "active",
		statusLabel: "Active",
		stage: "Build",
		health: 86,
		dueDate: "2026-07-14",
		summary:
			"Modernizes the checkout funnel with server-rendered product promises, typed route loaders, and a simplified payment handoff.",
		risk: "Payment exception mapping still needs sign-off from finance operations.",
		nextDecision: "Approve exception taxonomy",
		budget: { total: 520000, used: 341000 },
		milestones: [
			{ name: "Flow instrumentation", date: "2026-06-07", status: "Done" },
			{
				name: "Provider fallback test",
				date: "2026-06-20",
				status: "In progress",
			},
			{ name: "Production ramp", date: "2026-07-14", status: "Planned" },
		],
		updates: [
			{
				date: "2026-06-02",
				note: "Reduced checkout form state from seven islands to three route-level loaders.",
			},
			{
				date: "2026-05-29",
				note: "Payment provider sandbox passed 95 percent of exception fixtures.",
			},
		],
	},
	{
		id: "compass-billing",
		name: "Compass billing workspace",
		segment: "Billing",
		owner: "Mateo Silva",
		status: "active",
		statusLabel: "Active",
		stage: "Launch",
		health: 91,
		dueDate: "2026-06-28",
		summary:
			"Unifies invoice review, account credits, and tax evidence workflows into one operations surface.",
		risk: "Regional tax labels are changing while QA is already in progress.",
		nextDecision: "Freeze copy deck",
		budget: { total: 390000, used: 297000 },
		milestones: [
			{ name: "Role audit", date: "2026-06-04", status: "Done" },
			{ name: "Localization QA", date: "2026-06-18", status: "In progress" },
			{ name: "General availability", date: "2026-06-28", status: "Planned" },
		],
		updates: [
			{
				date: "2026-06-01",
				note: "Support agents completed first invoice adjustment drill.",
			},
			{
				date: "2026-05-27",
				note: "Credit memo edge cases moved from API routes into server functions.",
			},
		],
	},
	{
		id: "mercury-support",
		name: "Mercury support triage",
		segment: "Customer operations",
		owner: "Anika Rao",
		status: "at-risk",
		statusLabel: "At risk",
		stage: "Build",
		health: 64,
		dueDate: "2026-07-05",
		summary:
			"Routes high-priority support events into an assisted triage queue with SLA-aware escalation hints.",
		risk: "Classifier precision is below the support leadership launch threshold.",
		nextDecision: "Choose fallback queue policy",
		budget: { total: 460000, used: 338000 },
		milestones: [
			{ name: "SLA taxonomy", date: "2026-06-05", status: "Done" },
			{ name: "Classifier calibration", date: "2026-06-21", status: "At risk" },
			{ name: "Manager pilot", date: "2026-07-05", status: "Planned" },
		],
		updates: [
			{
				date: "2026-06-03",
				note: "False positives dropped, but enterprise escalations are still noisy.",
			},
			{
				date: "2026-05-30",
				note: "Added daily calibration packet for support leads.",
			},
		],
	},
	{
		id: "prism-data-portal",
		name: "Prism data portal",
		segment: "Analytics",
		owner: "Olivia Chen",
		status: "planning",
		statusLabel: "Planning",
		stage: "Discovery",
		health: 78,
		dueDate: "2026-08-09",
		summary:
			"Creates a governed entry point for self-serve launch metrics, cohort cuts, and saved business reviews.",
		risk: "Metric ownership model is not final for sales-assisted teams.",
		nextDecision: "Confirm semantic layer owners",
		budget: { total: 610000, used: 122000 },
		milestones: [
			{
				name: "Access policy draft",
				date: "2026-06-12",
				status: "In progress",
			},
			{
				name: "First dashboard migration",
				date: "2026-07-10",
				status: "Planned",
			},
			{ name: "Stakeholder beta", date: "2026-08-09", status: "Planned" },
		],
		updates: [
			{
				date: "2026-06-02",
				note: "Data council approved the first three shared dashboard templates.",
			},
			{
				date: "2026-05-25",
				note: "Warehouse lineage checks identified two stale adoption metrics.",
			},
		],
	},
	{
		id: "beacon-onboarding",
		name: "Beacon mobile onboarding",
		segment: "Growth",
		owner: "Nina Park",
		status: "active",
		statusLabel: "Active",
		stage: "Operate",
		health: 88,
		dueDate: "2026-06-22",
		summary:
			"Runs a guided first-week experience with route-prefetched checklists and adaptive education prompts.",
		risk: "Push notification opt-in copy needs final legal review.",
		nextDecision: "Select ramp cohort",
		budget: { total: 280000, used: 214000 },
		milestones: [
			{ name: "Activation baseline", date: "2026-05-24", status: "Done" },
			{ name: "Cohort ramp", date: "2026-06-10", status: "In progress" },
			{ name: "Experiment readout", date: "2026-06-22", status: "Planned" },
		],
		updates: [
			{
				date: "2026-06-01",
				note: "Early cohort improved checklist completion by 7.4 percentage points.",
			},
			{
				date: "2026-05-28",
				note: "Server-side route preloading removed the largest onboarding spinner.",
			},
		],
	},
	{
		id: "orion-admin",
		name: "Orion admin migration",
		segment: "Platform",
		owner: "Mateo Silva",
		status: "blocked",
		statusLabel: "Blocked",
		stage: "Build",
		health: 42,
		dueDate: "2026-07-30",
		summary:
			"Moves legacy admin workflows into a typed full-stack React surface with consolidated audit trails.",
		risk: "Legacy permission service does not expose the role matrix needed by the new workflow.",
		nextDecision: "Escalate permission adapter",
		budget: { total: 730000, used: 482000 },
		milestones: [
			{ name: "Route inventory", date: "2026-05-31", status: "Done" },
			{ name: "Permission adapter", date: "2026-06-19", status: "Blocked" },
			{ name: "Ops migration", date: "2026-07-30", status: "Planned" },
		],
		updates: [
			{
				date: "2026-06-03",
				note: "Adapter contract was rejected because two audit fields are missing upstream.",
			},
			{
				date: "2026-05-29",
				note: "Admin workflow snapshots were moved into a fixture-backed server function.",
			},
		],
	},
];

export function getOwners() {
	return Array.from(new Set(projects.map((project) => project.owner))).sort();
}

export function formatCurrency(value: number) {
	return new Intl.NumberFormat("en-US", {
		currency: "USD",
		maximumFractionDigits: 0,
		notation: value >= 100000 ? "compact" : "standard",
		style: "currency",
	}).format(value);
}

export function toProjectView(project: Project) {
	const percentUsed = Math.round(
		(project.budget.used / project.budget.total) * 100,
	);

	return {
		...project,
		budget: {
			percentUsed,
			remaining: formatCurrency(project.budget.total - project.budget.used),
			total: formatCurrency(project.budget.total),
			used: formatCurrency(project.budget.used),
		},
	};
}

export function filterProjects(filter: ProjectFilter) {
	return projects
		.filter(
			(project) => filter.status === "all" || project.status === filter.status,
		)
		.filter(
			(project) => filter.owner === "all" || project.owner === filter.owner,
		)
		.map(toProjectView);
}

export function getProject(projectId: string) {
	const project = projects.find((item) => item.id === projectId);
	return project ? toProjectView(project) : null;
}

export function getDashboard() {
	const activeProjects = projects.filter(
		(project) => project.status === "active",
	).length;
	const atRiskProjects = projects.filter(
		(project) => project.status === "at-risk" || project.status === "blocked",
	).length;
	const totalBudget = projects.reduce(
		(sum, project) => sum + project.budget.total,
		0,
	);
	const usedBudget = projects.reduce(
		(sum, project) => sum + project.budget.used,
		0,
	);
	const stageDistribution = ["Discovery", "Build", "Launch", "Operate"].map(
		(stage) => ({
			stage,
			count: projects.filter((project) => project.stage === stage).length,
		}),
	);
	const recentUpdates = projects
		.flatMap((project) =>
			project.updates.map((update) => ({
				...update,
				projectId: project.id,
				projectName: project.name,
			})),
		)
		.sort((a, b) => b.date.localeCompare(a.date))
		.slice(0, 4);

	return {
		metrics: {
			activeProjects,
			atRiskProjects,
			averageHealth: Math.round(
				projects.reduce((sum, project) => sum + project.health, 0) /
					projects.length,
			),
			budgetUsed: formatCurrency(usedBudget),
			openRisks:
				projects.filter((project) => project.status !== "planning").length + 2,
			remainingBudget: formatCurrency(totalBudget - usedBudget),
			totalProjects: projects.length,
		},
		recentUpdates,
		stageDistribution,
		updatedAt: "2026-06-03 14:00 CST",
		watchList: projects
			.filter(
				(project) =>
					project.status === "at-risk" || project.status === "blocked",
			)
			.sort((a, b) => a.health - b.health)
			.map(toProjectView),
	};
}

export function getPipeline() {
	const stages: Project["stage"][] = [
		"Discovery",
		"Build",
		"Launch",
		"Operate",
	];

	return {
		columns: stages.map((stage) => {
			const stageProjects = projects
				.filter((project) => project.stage === stage)
				.map(toProjectView);

			return {
				count: stageProjects.length,
				projects: stageProjects,
				stage,
			};
		}),
		cycleTarget: "8 weeks",
	};
}
