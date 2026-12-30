import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType, type Location } from "react-router-dom";

// Tiempo que se insiste en llegar a la posición: works.json, las imágenes y los
// modelos cargan después, y hasta entonces la página puede ser más corta.
const SETTLE_MS = 1500;
const USER_INPUT = ["wheel", "touchstart", "pointerdown", "keydown"];

const entryOf = ({ key, pathname, search, hash }: Location) => `${key}${pathname}${search}${hash}`;

/** Lleva la página a `getTop` y la sostiene ahí hasta que la persona la mueva. */
const settleScroll = (getTop: () => number | undefined) => {
	const end = performance.now() + SETTLE_MS;
	let frame = 0;
	const stop = () => {
		cancelAnimationFrame(frame);
		USER_INPUT.forEach((name) => window.removeEventListener(name, stop));
	};
	const step = () => {
		const top = getTop();
		if (top !== undefined && Math.abs(window.scrollY - top) > 1) window.scrollTo(0, top);
		if (performance.now() < end) frame = requestAnimationFrame(step);
		else stop();
	};
	USER_INPUT.forEach((name) => window.addEventListener(name, stop, { passive: true }));
	step();
	return stop;
};

// Una página nueva empieza arriba (o en la sección de su #ancla); con atrás y
// adelante se regresa a donde estaba. Moverse dentro de la misma página, como al
// filtrar en /works, no toca el scroll.
export default function ScrollToTop(): null {
	const location = useLocation();
	const action = useNavigationType();
	const positions = useRef(new Map<string, number>());
	const visit = useRef<{ from?: Location; to?: Location }>({});
	// Entre el "atrás" y el cambio de página, el navegador ya mueve el scroll de
	// la página que se deja: esa posición no se guarda.
	const leaving = useRef(false);

	useEffect(() => {
		const save = () => {
			const { to } = visit.current;
			if (to && !leaving.current) positions.current.set(entryOf(to), window.scrollY);
		};
		const leave = () => {
			leaving.current = true;
		};
		window.addEventListener("scroll", save, { passive: true });
		window.addEventListener("popstate", leave);
		return () => {
			window.removeEventListener("scroll", save);
			window.removeEventListener("popstate", leave);
		};
	}, []);

	// Antes de pintar: si no, el navegador mueve el scroll por su cuenta al cambiar
	// el contenido y esa posición reemplazaría a la guardada.
	useLayoutEffect(() => {
		leaving.current = false;
		if (visit.current.to !== location) visit.current = { from: visit.current.to, to: location };
		const { from } = visit.current;
		const entry = entryOf(location);
		if (from?.pathname === location.pathname) {
			if (action !== "POP") positions.current.set(entry, window.scrollY);
			return;
		}

		const saved = positions.current.get(entry);
		if (action === "POP" && saved !== undefined) return settleScroll(() => saved);
		if (location.hash) {
			const id = decodeURIComponent(location.hash.slice(1));
			return settleScroll(() => {
				const section = document.getElementById(id);
				return section
					? Math.min(
							section.getBoundingClientRect().top + window.scrollY,
							document.documentElement.scrollHeight - window.innerHeight
						)
					: undefined;
			});
		}
		if (action === "POP") return;
		window.scrollTo(0, 0);
		positions.current.set(entry, 0);
	}, [location, action]);

	return null;
}
