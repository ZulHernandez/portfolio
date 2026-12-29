import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { getPages } from "./pages.mjs";

// Sin esto, una página nueva se compartiría con la miniatura de Inicio.
it("cada ruta de App.tsx tiene su miniatura, y al revés", () => {
	const app = readFileSync("src/App.tsx", "utf-8");
	const routes = [...app.matchAll(/<Route path="(\/[^"]*)"/g)].map((match) => match[1]);
	expect(getPages().map((page) => page.path).sort()).toEqual(routes.sort());
});
