import { describe, it, expect } from "vitest";
import worksData from "../../public/data/works.json";
import type { WorkEntry } from "../types";
import { nextCase } from "./worksData";

const works: WorkEntry[] = worksData.works;

describe("nextCase", () => {
	it("goes through every case and returns to the first one", () => {
		const cases = works.filter((work) => work.hasDetail).map((work) => work.slug);
		const visited = [cases[0]];
		while (visited.length < cases.length) {
			visited.push(nextCase(works, visited[visited.length - 1])!.slug);
		}

		expect(visited).toEqual(cases);
		expect(nextCase(works, cases[cases.length - 1])?.slug).toBe(cases[0]);
	});

	it("skips works without a case page", () => {
		const [first, second, third] = works;
		const list = [first, { ...second, hasDetail: false }, third];

		expect(nextCase(list, first.slug)?.slug).toBe(third.slug);
	});

	it("has no next case for an unknown slug or a single case", () => {
		expect(nextCase(works, "nope")).toBeUndefined();
		expect(nextCase([works[0]], works[0].slug)).toBeUndefined();
	});
});
