#!/usr/bin/env node
// Genera, después de "vite build", una copia estática de dist/index.html por
// cada página, con su propio <title>, descripción y miniatura ya escritos en el
// HTML: los bots que arman la vista previa de un link (Facebook, X, WhatsApp,
// Slack, LinkedIn) no ejecutan JavaScript. CoSeo.tsx resuelve el título y la
// descripción en vivo para el navegador. Apache sirve estos archivos tal cual
// (ver public/.htaccess: un archivo real gana sobre el fallback a la SPA).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { getPages, ROOT, SITE_URL } from "./pages.mjs";

const DIST = join(ROOT, "dist");

const escapeHtml = (text) =>
	text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const template = readFileSync(join(DIST, "index.html"), "utf-8");
const pages = getPages();

for (const { key, path, outFile, title, description } of pages) {
	const url = `${SITE_URL}${path}`;
	const tags = [
		`<meta name="description" content="${escapeHtml(description)}" />`,
		`<link rel="canonical" href="${url}" />`,
		`<meta property="og:title" content="${escapeHtml(title)}" />`,
		`<meta property="og:description" content="${escapeHtml(description)}" />`,
		`<meta property="og:url" content="${url}" />`,
		`<meta property="og:image:alt" content="${escapeHtml(title)}" />`,
		`<meta name="twitter:title" content="${escapeHtml(title)}" />`,
		`<meta name="twitter:description" content="${escapeHtml(description)}" />`,
	].join("\n\t\t");

	// index.html ya trae las etiquetas de imagen con la miniatura de Inicio.
	const html = template
		.replace(/<title>.*?<\/title>/s, () => `<title>${escapeHtml(title)}</title>`)
		.replaceAll(`${SITE_URL}/og/home.jpg`, `${SITE_URL}/og/${key}.jpg`)
		.replace("</head>", () => `\t\t${tags}\n\t</head>`);

	const file = join(DIST, outFile);
	mkdirSync(dirname(file), { recursive: true });
	writeFileSync(file, html);
}

console.log(`generate-seo-html: ${pages.length} páginas estáticas escritas en dist/.`);
