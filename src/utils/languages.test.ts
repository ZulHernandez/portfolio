import { afterEach, describe, it, expect, vi } from "vitest";
import {
	DEFAULT_LANGUAGE,
	detectLanguage,
	readSavedLanguage,
	saveLanguage,
	SUPPORTED_LANGUAGES,
} from "./languages";

describe("languages", () => {
	it("lists at least one supported language with a code and label", () => {
		expect(SUPPORTED_LANGUAGES.length).toBeGreaterThan(0);
		SUPPORTED_LANGUAGES.forEach((lang) => {
			expect(lang.code).toBeTruthy();
			expect(lang.label).toBeTruthy();
		});
	});

	it("has a default language that is itself a supported language", () => {
		expect(SUPPORTED_LANGUAGES.map((lang) => lang.code)).toContain(DEFAULT_LANGUAGE);
	});
});

describe("detectLanguage", () => {
	it.each([
		[["es-MX", "en-US"], null, "es"],
		[["en-US", "es"], null, "en"],
		[["fr-FR"], null, "en"],
		[["fr", "es"], null, "es"],
		[[], null, "en"],
		[["es-MX"], "en", "en"],
		[["es-MX"], "klingon", "es"],
	])("with a browser in %j and %j saved, opens in %s", (browser, saved, expected) => {
		expect(detectLanguage(browser, saved)).toBe(expected);
	});
});

describe("saved language", () => {
	afterEach(() => {
		vi.restoreAllMocks();
		localStorage.clear();
	});

	it("remembers the last choice", () => {
		expect(readSavedLanguage()).toBeNull();
		saveLanguage("es");
		expect(readSavedLanguage()).toBe("es");
	});

	it("does not fail when the browser blocks storage", () => {
		const blocked = () => {
			throw new DOMException("blocked", "SecurityError");
		};
		vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
		vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);

		expect(() => saveLanguage("es")).not.toThrow();
		expect(readSavedLanguage()).toBeNull();
	});
});
