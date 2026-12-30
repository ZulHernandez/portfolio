// Idiomas soportados por el sitio. Agregar un idioma nuevo es, en teoría:
// (1) un archivo más en src/locales/<code>/translation.json con las mismas
// claves que los existentes, y (2) una fila más aquí. Ningún componente
// necesita tocarse — CoLanguageSwitch, i18n.js y useTranslation() ya leen
// esta lista / el locale activo dinámicamente.
export interface SupportedLanguage {
	code: string;
	label: string;
}

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
	{ code: "en", label: "EN" },
	{ code: "es", label: "ES" },
];

export const DEFAULT_LANGUAGE = "en";

const STORAGE_KEY = "language";

const findSupported = (code: string | null | undefined) =>
	SUPPORTED_LANGUAGES.find((lang) => lang.code === code)?.code;

/**
 * Idioma con el que abre el sitio: el que la persona eligió antes; si no, el
 * primero de su navegador que exista aquí ("es-MX" cuenta como "es").
 */
export const detectLanguage = (browserLanguages: readonly string[], saved?: string | null): string =>
	findSupported(saved) ??
	browserLanguages
		.map((tag) => findSupported(tag.toLowerCase().split("-")[0]))
		.find((code) => code !== undefined) ??
	DEFAULT_LANGUAGE;

// El navegador puede bloquear localStorage y lanzar un error con solo leerlo; en
// ese caso el sitio funciona igual, sin recordar el idioma.
export const readSavedLanguage = (): string | null => {
	try {
		return localStorage.getItem(STORAGE_KEY);
	} catch {
		return null;
	}
};

export const saveLanguage = (code: string) => {
	try {
		localStorage.setItem(STORAGE_KEY, code);
	} catch {
		// Sin almacenamiento, la elección dura hasta recargar.
	}
};
