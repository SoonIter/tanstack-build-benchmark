import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/rsbuild";

export default defineConfig({
	server: {
		port: 3001,
		host: "127.0.0.1",
	},
	plugins: [pluginReact(), tanstackStart()],
});
