import { useEffect, useState } from "react";

// Altura de la ventana (de 0 a 1) que debe cruzar una sección para ser la actual.
const LINE = 0.35;

/** Índice de la sección que se está viendo, entre las que tienen esos `ids`. */
const useActiveSection = (ids: string[]): number => {
	const [active, setActive] = useState(0);
	const key = ids.join(" ");

	useEffect(() => {
		let frame = 0;
		const update = () => {
			frame = 0;
			const { scrollHeight } = document.documentElement;
			const tops = key
				.split(" ")
				.map((id) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity);
			// Una última sección corta puede no llegar a la línea ni al final.
			const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= scrollHeight - 2;
			const line = atEnd ? window.innerHeight : window.innerHeight * LINE;
			// Hasta arriba siempre es la primera, aunque la segunda ya cruce la línea.
			const index = window.scrollY > 0 ? tops.filter((top) => top <= line).length - 1 : 0;
			setActive(Math.max(0, index));
		};
		const schedule = () => {
			frame ||= requestAnimationFrame(update);
		};

		update();
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", schedule);
		};
	}, [key]);

	return active;
};

export default useActiveSection;
