import { MathUtils } from "three";
import type { CreateAnimation } from ".";
import { createGesture } from "./gesture";

// Alguien escribe un renglón en la máquina de Topito: las teclas bajan en ráfagas
// irregulares, el carro avanza una letra por golpe y al final regresa de golpe.

const KEYS = 19;
const KEY_DEPTH = 0.045; // medidas del .glb, donde el modelo mide 2
const PRESS_MS = 130;
const LETTER_MS = [75, 150] as const;
const SPACE_MS = 260; // pausa entre palabras
const TRAVEL = 0.2; // lo más que se aleja el carro sin salirse del visor
const PAUSE_MS = 320;
const RETURN_MS = 230;
const BUMP_MS = 260;
const BUMP = 0.022;

export const createTyping: CreateAnimation = ({ part }) => {
	const carriage = part("carriage");
	const keys = Array.from({ length: KEYS }, (_, i) => part(`key${i}`));
	let strokes: { at: number; key: number }[] = [];
	let end = 0;

	const start = () => {
		strokes = [];
		let at = 0;
		for (let word = MathUtils.randInt(3, 4); word > 0; word--) {
			for (let letter = MathUtils.randInt(2, 5); letter > 0; letter--) {
				const previous = strokes.at(-1)?.key ?? 0;
				// Nunca la misma tecla dos veces seguidas.
				strokes.push({ at, key: (previous + MathUtils.randInt(1, KEYS - 1)) % KEYS });
				at += MathUtils.randFloat(...LETTER_MS);
			}
			at += SPACE_MS;
		}
		end = at + PAUSE_MS;
		return end + RETURN_MS + BUMP_MS;
	};

	const pose = (ms: number) => {
		for (const key of keys) key.position.y = 0;
		let typed = 0;
		for (const { at, key } of strokes) {
			const press = (ms - at) / PRESS_MS;
			if (press < 0) break;
			// El carro salta al soltarse la tecla.
			typed += MathUtils.clamp(press * 2 - 1, 0, 1);
			if (press < 1) keys[key].position.y = -KEY_DEPTH * Math.sin(press * Math.PI);
		}
		const away = (typed / strokes.length) * TRAVEL;
		const back = MathUtils.clamp((ms - end) / RETURN_MS, 0, 1);
		const bump = MathUtils.clamp((ms - end - RETURN_MS) / BUMP_MS, 0, 1);
		// Quien escribe está en -X: el carro avanza hacia su izquierda y rebota al llegar.
		carriage.position.z = -away * (1 - back * back) - BUMP * Math.sin(bump * Math.PI) * (1 - bump);
	};

	return createGesture({ rest: [2.5, 5], start, pose });
};
