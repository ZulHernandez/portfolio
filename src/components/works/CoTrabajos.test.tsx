import { describe, it, expect, beforeEach } from "vitest";
import { act, render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import i18n from "../../i18n";
import CoTrabajos from "./CoTrabajos";

const Search = () => <output>{useLocation().search}</output>;

const renderWorks = async (url = "/works") => {
	render(
		<MemoryRouter initialEntries={[url]}>
			<CoTrabajos />
			<Search />
		</MemoryRouter>
	);
	// Los tags salen de /data/works.json, que se pide en runtime
	// (useWorksData) en vez de venir ya en el bundle — hay que esperar a
	// que resuelva el fetch antes de que existan los botones.
	return screen.findAllByRole("button");
};

const labels = () => screen.getAllByRole("button").map((button) => button.textContent);
const pressed = () =>
	screen
		.getAllByRole("button")
		.filter((button) => button.getAttribute("aria-pressed") === "true")
		.map((button) => button.textContent);
const cards = () => screen.getAllByRole("heading", { level: 3 }).length;

describe("CoTrabajos", () => {
	beforeEach(async () => {
		await act(async () => {
			await i18n.changeLanguage("es");
		});
	});

	it("shows the categories in a fixed order, with how many works each has", async () => {
		await renderWorks();

		expect(labels()).toEqual([
			"Todos 7",
			"Sistemas de diseño 2",
			"DesignOps 3",
			"IA 3",
			"Producto digital 3",
			"Desarrollo 4",
		]);
		expect(pressed()).toEqual(["Todos 7"]);
	});

	it("shows as many works as each count says, and clears on a second click", async () => {
		const [all, ...categories] = await renderWorks();
		const total = cards();

		for (const category of categories) {
			fireEvent.click(category);
			expect(pressed()).toEqual([category.textContent]);
			expect(category.textContent).toMatch(new RegExp(` ${cards()}$`));

			fireEvent.click(category);
			expect(pressed()).toEqual([all.textContent]);
			expect(cards()).toBe(total);
		}
	});

	it("clears the filter with the first button", async () => {
		const [all, category] = await renderWorks();
		const total = cards();

		fireEvent.click(category);
		expect(cards()).toBeLessThan(total);
		fireEvent.click(all);
		expect(cards()).toBe(total);
		expect(pressed()).toEqual([all.textContent]);
	});

	it("keeps the filter in the URL", async () => {
		const [all] = await renderWorks("/works?categoria=producto-digital");
		const search = screen.getByRole("status");
		expect(pressed()).toEqual(["Producto digital 3"]);
		expect(cards()).toBe(3);

		fireEvent.click(screen.getByRole("button", { name: /^IA/ }));
		expect(search).toHaveTextContent("?categoria=ia");

		fireEvent.click(all);
		expect(search).toBeEmptyDOMElement();
	});

	it("shows every work when the category in the URL does not exist", async () => {
		await renderWorks("/works?categoria=nope");
		expect(pressed()).toEqual(["Todos 7"]);
		expect(cards()).toBe(7);
	});

	it("keeps the category selected when the language changes", async () => {
		await renderWorks();
		fireEvent.click(screen.getByRole("button", { name: /^IA/ }));
		expect(cards()).toBe(3);

		await act(async () => {
			await i18n.changeLanguage("en");
		});

		expect(labels()).toEqual([
			"All 7",
			"Design systems 2",
			"DesignOps 3",
			"AI 3",
			"Digital product 3",
			"Development 4",
		]);
		expect(pressed()).toEqual(["AI 3"]);
		expect(cards()).toBe(3);
	});
});
