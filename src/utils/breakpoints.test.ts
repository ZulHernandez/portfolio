import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MOBILE_BREAKPOINT } from "./breakpoints";

describe("MOBILE_BREAKPOINT", () => {
	it("coincide con el mixin mobile de los estilos", () => {
		const mixins = readFileSync("src/styles/partials/_mixins.scss", "utf-8");
		const width = mixins.match(/@mixin mobile \{\s*@media \(max-width: (\d+)px\)/)?.[1];
		expect(Number(width)).toBe(MOBILE_BREAKPOINT);
	});
});
