import { MathUtils, Vector2 } from "three";
import type { CreateAnimation } from ".";
import { createGesture } from "./gesture";

// El mouse de Arte se desliza, hace clic y la pantalla parpadea al responder.

const SCREEN = "FFFFFF";
const SLIDE_MS = 420;
const AIM_MS = 160; // se detiene antes de cada clic
const CLICK_MS = 170;
const BACK_MS = 600;
const HOLD_MS = 450;
const PRESSED = 0.76; // qué tan bajos quedan los botones
// Hasta dónde se mueve sin separarse del cable ni tocar la base del monitor, en las
// medidas del .glb, donde el modelo mide 2.
const REACH = { x: [0.02, 0.11], z: [-0.07, 0.03] } as const;
// Brillo de la pantalla después del clic, por pasos.
const FLICKER = [0.45, 1.5, 0.7, 1.3, 0.9, 1.12];
const FLICKER_STEP_MS = 55;

export const createClicking: CreateAnimation = ({ part, tint }) => {
	const click = part("click");
	const mouse = part("mouse");
	const origin = click.position.clone();
	const screen = tint(SCREEN);
	const lit = screen.clone();
	const stops = [new Vector2(), new Vector2(), new Vector2(), new Vector2()];
	const place = new Vector2();
	const clicks = [0, 0];
	const slides = [0, 0, 0];

	const start = () => {
		// Dos paradas distintas, con un clic en cada una, y de vuelta a su lugar.
		const near = Math.random() < 0.5;
		[stops[1], stops[2]].forEach((stop, i) => {
			const side = (i === 0) === near ? 0.2 : 0.8;
			stop.set(
				MathUtils.lerp(...REACH.x, MathUtils.clamp(side + MathUtils.randFloatSpread(0.4), 0, 1)),
				MathUtils.lerp(...REACH.z, Math.random())
			);
		});
		clicks[0] = SLIDE_MS + AIM_MS;
		slides[1] = clicks[0] + CLICK_MS + MathUtils.randFloat(250, 600);
		clicks[1] = slides[1] + SLIDE_MS + AIM_MS;
		slides[2] = clicks[1] + CLICK_MS + HOLD_MS;
		return slides[2] + BACK_MS;
	};

	const pose = (ms: number) => {
		const leg = ms >= slides[2] ? 2 : ms >= slides[1] ? 1 : 0;
		const moved = MathUtils.smoothstep(ms - slides[leg], 0, leg === 2 ? BACK_MS : SLIDE_MS);
		place.lerpVectors(stops[leg], stops[leg + 1], moved);
		for (const half of [click, mouse]) {
			half.position.x = origin.x + place.x;
			half.position.z = origin.z + place.y;
		}

		const since = ms - (ms >= clicks[1] ? clicks[1] : clicks[0]);
		const press = since > 0 && since < CLICK_MS ? Math.sin((since / CLICK_MS) * Math.PI) : 0;
		click.scale.y = 1 - (1 - PRESSED) * press;
		// La pantalla responde cuando el botón llega abajo.
		const step = Math.floor((since - CLICK_MS / 2) / FLICKER_STEP_MS);
		screen.copy(lit).multiplyScalar(FLICKER[step] ?? 1);
	};

	return createGesture({ rest: [3, 5.5], start, pose });
};
