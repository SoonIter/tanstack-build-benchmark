/// <reference types="vite/client" />
/// <reference types="@rsbuild/core/types" />

declare module "*.css?url" {
	const href: string;
	export default href;
}
