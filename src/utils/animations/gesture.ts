import { MathUtils } from "three";
import type { ModelAnimation } from ".";

interface Gesture {
	/** Segundos de pausa entre un gesto y otro. */
	rest: [min: number, max: number];
	/** Prepara el gesto (puede variar cada vez) y dice cuántos milisegundos dura. */
	start: () => number;
	/** Acomoda las partes según lo que lleva el gesto; termina siempre en su duración. */
	pose: (ms: number) => void;
}

export const COOLDOWN_MS = 1200;

/**
 * Gesto corto que se repite con pausas irregulares, para que las tarjetas de una
 * misma página no se muevan a la par, y también cuando entra el mouse.
 */
export const createGesture = ({ rest, start, pose }: Gesture): ModelAnimation => {
	let age = 0;
	let duration = 0;
	let idle = COOLDOWN_MS;
	let wait = MathUtils.randFloat(0.3, 1) * rest[1] * 1000;

	const begin = () => {
		age = 0;
		idle = 0;
		duration = start();
		wait = MathUtils.randFloat(...rest) * 1000;
	};

	return {
		update: (elapsedMs) => {
			if (duration) {
				age = Math.min(age + elapsedMs, duration);
				pose(age);
				if (age === duration) duration = 0;
				return;
			}
			idle += elapsedMs;
			if (idle >= wait) begin();
		},
		onEnter: () => {
			if (!duration && idle >= COOLDOWN_MS) begin();
		},
	};
};
