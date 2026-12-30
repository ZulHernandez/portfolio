// Helpers compartidos por CoTimeline, CoColab (home) y RoResume — los tres
// consumidores de public/data/experience.json. Centralizados aquí para que
// "cómo se ve una fecha" o "qué idioma toca mostrar" tenga una sola
// implementación en vez de una por componente.

import dayjs from "dayjs";
import "dayjs/locale/es";

export type Lang = "en" | "es";

/** i18next reporta cosas como "es-MX"; solo nos importan "en"/"es". */
export const resolveLang = (i18nLanguage: string): Lang =>
	i18nLanguage.toLowerCase().startsWith("es") ? "es" : "en";

// Respaldo de `careerStartDate` mientras carga experience.json (o si falla).
const FALLBACK_CAREER_START = "2016-04-01";

/** Años de experiencia completos, los mismos en Home y en el currículum. */
export const careerYears = (careerStartDate = FALLBACK_CAREER_START): number =>
	dayjs().diff(dayjs(careerStartDate), "year");

const PRESENT_LABEL: Record<Lang, string> = {
	en: "present",
	es: "actualidad",
};

/**
 * "sep 2025 - present" (granularity "month", el default) o "2025 - present"
 * (granularity "year", usado por las tarjetas compactas de "Where I have
 * collaborated") o "09/2025 - present" (granularity "numeric", la del
 * currículum: los sistemas de reclutamiento la leen igual en cualquier idioma). endDate null se muestra como "present"/"actualidad".
 *
 * Antes cada sección (timeline/colab/resume) guardaba esta cadena ya escrita
 * a mano en translation.json — lo que permitió que se desincronizaran (p.ej.
 * Liverpool seguía diciendo "present" en el timeline mucho después de que el
 * puesto terminara). Calcularla a partir de startDate/endDate reales lo hace
 * imposible.
 */
export const formatDateRange = (
	startDate: string,
	endDate: string | null,
	lang: Lang,
	granularity: "month" | "year" | "numeric" = "month"
): string => {
	const format = { month: "MMM YYYY", year: "YYYY", numeric: "MM/YYYY" }[granularity];
	const start = dayjs(startDate).locale(lang).format(format).toLowerCase();
	const end = endDate ? dayjs(endDate).locale(lang).format(format).toLowerCase() : PRESENT_LABEL[lang];
	return `${start} - ${end}`;
};
