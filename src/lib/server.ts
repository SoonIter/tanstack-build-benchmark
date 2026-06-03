import { createServerFn } from "@tanstack/react-start";
import {
	filterProjects,
	getDashboard,
	getOwners,
	getPipeline,
	getProject,
	type ProjectFilter,
} from "./data";

export const fetchDashboard = createServerFn({ method: "GET" }).handler(
	async () => {
		return getDashboard();
	},
);

export const fetchPipeline = createServerFn({ method: "GET" }).handler(
	async () => {
		return getPipeline();
	},
);

export const fetchProjects = createServerFn({ method: "GET" })
	.inputValidator((input: ProjectFilter | undefined) => ({
		owner: input?.owner || "all",
		status: input?.status || "all",
	}))
	.handler(async ({ data }) => {
		return {
			filters: data,
			owners: getOwners(),
			projects: filterProjects(data),
		};
	});

export const fetchProject = createServerFn({ method: "GET" })
	.inputValidator((projectId: string) => projectId)
	.handler(async ({ data }) => {
		return getProject(data);
	});
