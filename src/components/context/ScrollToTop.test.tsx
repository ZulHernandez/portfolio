import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import ScrollToTop from "./ScrollToTop";

const Buttons = () => {
	const navigate = useNavigate();
	return (
		<>
			<button onClick={() => navigate("/works/io")}>case</button>
			<button onClick={() => navigate("?categoria=ia", { replace: true })}>filter</button>
			<button onClick={() => navigate(-1)}>back</button>
			<button onClick={() => navigate(1)}>forward</button>
		</>
	);
};

const press = (name: string) => act(async () => void fireEvent.click(screen.getByText(name)));
const scroll = (top: number) => {
	window.scrollY = top;
	fireEvent.scroll(window);
};

describe("ScrollToTop", () => {
	beforeEach(() => {
		window.scrollY = 0;
		vi.spyOn(window, "scrollTo").mockImplementation(((_: number, top: number) => {
			scroll(top);
		}) as typeof window.scrollTo);
		render(
			<MemoryRouter initialEntries={["/works"]}>
				<ScrollToTop />
				<Buttons />
			</MemoryRouter>
		);
	});
	afterEach(() => vi.restoreAllMocks());

	it("starts new pages at the top and returns to where each one was", async () => {
		scroll(900);
		await press("case");
		expect(window.scrollY).toBe(0);

		scroll(3000);
		await press("back");
		expect(window.scrollY).toBe(900);

		await press("forward");
		expect(window.scrollY).toBe(3000);
	});

	it("does not move when only the filter changes, and remembers it", async () => {
		scroll(400);
		await press("filter");
		expect(window.scrollY).toBe(400);

		await press("case");
		await press("back");
		expect(window.scrollY).toBe(400);
	});
});
