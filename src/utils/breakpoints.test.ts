import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MOBILE_BREAKPOINT, MOBILE_SIDE, mobileSide } from "./breakpoints";

describe("MOBILE_BREAKPOINT", () => {
	it("coincide con el mixin mobile de los estilos", () => {
		const mixins = readFileSync("src/styles/partials/_mixins.scss", "utf-8");
		const width = mixins.match(/@mixin mobile \{\s*@media \(max-width: (\d+)px\)/)?.[1];
		expect(Number(width)).toBe(MOBILE_BREAKPOINT);
	});
});

describe("mobileSide", () => {
	it("matches the page margin in the styles", () => {
		const variables = readFileSync("src/styles/partials/_variables.scss", "utf-8");
		const { min, max, from, slope } = MOBILE_SIDE;
		expect(variables).toContain(
			`$mobile-side: clamp(${min}px, calc(${min}px + (100vw - ${from}px) * ${slope}), ${max}px);`,
		);
	});

	it("stays at 20px on phones and grows up to 48px", () => {
		expect([360, 390, 480].map(mobileSide)).toEqual([20, 20, 20]);
		expect(mobileSide(768)).toBeCloseTo(41.3, 1);
		expect(mobileSide(860)).toBe(48);
	});
});
