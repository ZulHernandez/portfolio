import { describe, it, expect, beforeEach } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { NavigationContext } from "../context/NavigationContext";
import i18n from "../../i18n";
import CoFooter from "./CoFooter";
import CoNav from "./CoNav";

const renderAt = (ruta: string, url = ruta) =>
	render(
		<MemoryRouter initialEntries={[url || "/nope"]}>
			<NavigationContext.Provider
				value={{
					ruta,
					setRuta: () => {},
					amplio: false,
					setAmplio: () => {},
					indexSlot: null,
					setIndexSlot: () => {},
				}}
			>
				<CoNav />
				<CoFooter />
			</NavigationContext.Provider>
		</MemoryRouter>
	);

const current = () =>
	screen
		.getAllByRole("link")
		.filter((link) => link.getAttribute("aria-current") === "page")
		.map((link) => link.getAttribute("href"));
const contact = () => screen.getByRole("link", { name: "Contacto" }).getAttribute("href");

describe("CoNav", () => {
	beforeEach(async () => {
		await act(async () => {
			await i18n.changeLanguage("es");
		});
	});

	// Una vez en el header y otra en el footer.
	it.each([
		["/", ["/", "/"]],
		["/works", ["/works", "/works"]],
		["/works/io", ["/works", "/works"]],
		["/resume", ["/resume", "/resume"]],
		["", []],
	])("marks the current section in %s", (ruta, expected) => {
		renderAt(ruta);
		expect(current()).toEqual(expected);
	});

	it("links to the contact section of the page, keeping the filter", () => {
		renderAt("/works", "/works?categoria=ia");
		expect(contact()).toBe("/works?categoria=ia#conozcamonos");
	});

	it("links to the contact section of Home from the error page", () => {
		renderAt("");
		expect(contact()).toBe("/#conozcamonos");
	});
});
