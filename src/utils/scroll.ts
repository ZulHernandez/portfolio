/** Eventos con los que la persona toma el control del scroll. */
export const USER_INPUT = ["wheel", "touchstart", "pointerdown", "keydown"];

const MAX_CORRECTIONS = 4;

const arrived = (section: HTMLElement) => {
	const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
	const { scrollHeight } = document.documentElement;
	const atEnd = window.innerHeight + window.scrollY >= scrollHeight - 2;
	const distance = section.getBoundingClientRect().top - margin;
	return Math.abs(distance) < 2 || (atEnd && distance > 0);
};

/**
 * Se desplaza hasta la sección `id`. Lo que carga en el camino (imágenes,
 * modelos) la va moviendo, así que al llegar se corrige hasta que coincida.
 */
export const goToSection = (id: string) => {
	let corrections = 0;
	const stop = () => {
		window.removeEventListener("scrollend", go);
		USER_INPUT.forEach((name) => window.removeEventListener(name, stop));
	};
	const go = () => {
		const section = document.getElementById(id);
		if (!section || arrived(section) || ++corrections > MAX_CORRECTIONS) return stop();
		section.scrollIntoView({ behavior: "smooth" });
	};
	window.addEventListener("scrollend", go);
	USER_INPUT.forEach((name) => window.addEventListener(name, stop, { passive: true }));
	go();
};
