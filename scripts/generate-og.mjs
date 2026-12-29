#!/usr/bin/env node
// Genera la miniatura (1200x630) que muestran WhatsApp, LinkedIn, X, etc. al
// compartir cada página. Corre después de `npm run build`: abre la plantilla de
// src/og/ en un navegador sin ventana, guarda las imágenes en dist/og/ y agrega
// a su dirección una huella del contenido, para que las redes noten el cambio.
//
// Usa el Chrome o Edge ya instalado; los servidores de GitHub Actions lo traen.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { createServer } from "vite";
import { getPages, ROOT } from "./pages.mjs";

const DIST = join(ROOT, "dist");
const pages = getPages();

if (!existsSync(join(DIST, "index.html"))) {
	throw new Error("No existe dist/: corre antes `npm run build`.");
}

const openBrowser = async () => {
	for (const channel of ["chrome", "msedge"]) {
		try {
			// El 3D se dibuja por software para que salga igual en cualquier máquina.
			return await chromium.launch({
				channel,
				args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
			});
		} catch {
			// Se intenta con el siguiente.
		}
	}
	throw new Error("Las miniaturas necesitan Chrome o Edge instalado.");
};

const server = await createServer({
	root: ROOT,
	cacheDir: "node_modules/.vite-og",
	logLevel: "error",
	optimizeDeps: { entries: ["src/og/index.html"] },
	server: { host: "127.0.0.1", port: 5199, hmr: false },
});
let browser;
try {
	await server.listen();
	browser = await openBrowser();
	const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
	const errors = [];
	tab.on("pageerror", (error) => errors.push(error.message));
	await tab.goto(new URL("src/og/index.html", server.resolvedUrls.local[0]).href);
	await tab.waitForFunction(() => "renderCard" in window).catch((error) => {
		throw new Error(errors.join("\n") || error.message);
	});

	mkdirSync(join(DIST, "og"), { recursive: true });
	const versions = {};
	for (const { key } of pages) {
		await tab.evaluate((name) => window.renderCard(name), key);
		const image = await tab.screenshot({ type: "jpeg", quality: 88 });
		writeFileSync(join(DIST, "og", `${key}.jpg`), image);
		versions[key] = createHash("sha256").update(image).digest("hex").slice(0, 8);
		console.log(`og/${key}.jpg: ${Math.round(image.length / 1024)} KB`);
	}

	for (const { outFile } of pages) {
		const file = join(DIST, outFile);
		const html = readFileSync(file, "utf-8");
		writeFileSync(
			file,
			html.replace(/\/og\/([\w-]+)\.jpg(\?v=\w+)?/g, (_, key) => `/og/${key}.jpg?v=${versions[key]}`)
		);
	}
} finally {
	await browser?.close();
	await server.close();
}
