// Lista única de páginas del sitio, para el HTML estático de cada ruta
// (generate-seo-html.mjs) y su miniatura (generate-og.mjs). Los casos de
// estudio salen de works.json: basta con marcar `hasDetail`.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const SITE_URL = "https://zulhernandez.com";

const readJson = (path) => JSON.parse(readFileSync(join(ROOT, path), "utf-8"));

export const getPages = () => {
	const { seo } = readJson("src/locales/en/translation.json");
	const { works } = readJson("public/data/works.json");
	const pages = [
		{ key: "home", path: "/" },
		{ key: "works", path: "/works" },
		{ key: "resume", path: "/resume" },
		{ key: "about", path: "/about-me" },
		...works
			.filter((work) => work.hasDetail)
			.map(({ slug }) => ({ key: slug, path: `/works/${slug}` })),
	];
	return pages.map((page) => {
		if (!seo[page.key]) throw new Error(`Falta seo.${page.key} en src/locales/en/translation.json.`);
		return { ...page, outFile: `${page.path.slice(1)}/index.html`.replace(/^\//, ""), ...seo[page.key] };
	});
};
