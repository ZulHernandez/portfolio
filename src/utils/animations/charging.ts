import { MathUtils, Vector3 } from "three";
import type { CreateAnimation } from ".";
import { createGesture } from "./gesture";

// La palanca del conector se presiona y los contactos se encienden uno por uno,
// como si empezara a cargar; laten dos veces y se apagan.

const CONTACTS = ["D9962F", "D9962F", "D9962F", "4A4D56", "4A4D56"]; // color de cada punta
const INSIDE = "14151A"; // el interior de la boquilla, que se ilumina con ellos
const PRESS_ANGLE = -0.07;
const PRESS_MS = 180;
const FIRST_MS = 380;
const NEXT_MS = 170;
const RAMP_MS = 90;
const BEAT_MS = 520;
const BEATS = 2;
const OFF_MS = 320;

const ALL_ON_MS = FIRST_MS + NEXT_MS * CONTACTS.length;
const RELEASE_MS = ALL_ON_MS + BEAT_MS * BEATS;

// Pasan de 1 para que se vean encendidos aunque la cara esté en sombra.
const LIT = new Vector3(0.65, 2, 1.6);
const GLOW = new Vector3(0.05, 0.5, 0.45);

export const createCharging: CreateAnimation = ({ part, tint }) => {
	const lever = part("lever");
	const lights = CONTACTS.map((color, i) => {
		const light = tint(color, `contact${i}`);
		return { light, off: light.clone() };
	});
	const inside = tint(INSIDE);
	const dark = inside.clone();

	const pose = (ms: number) => {
		const pressed =
			MathUtils.smoothstep(ms, 0, PRESS_MS) - MathUtils.smoothstep(ms, RELEASE_MS, RELEASE_MS + PRESS_MS);
		lever.rotation.z = PRESS_ANGLE * pressed;

		const beat = MathUtils.clamp((ms - ALL_ON_MS) / BEAT_MS, 0, BEATS);
		const power = 0.8 + 0.2 * Math.cos(beat * Math.PI * 2);
		const fade = 1 - MathUtils.clamp((ms - RELEASE_MS) / OFF_MS, 0, 1);
		let total = 0;
		lights.forEach(({ light, off }, i) => {
			const on = MathUtils.clamp((ms - FIRST_MS - NEXT_MS * i) / RAMP_MS, 0, 1) * power * fade;
			light.lerpVectors(off, LIT, on);
			total += on / lights.length;
		});
		inside.lerpVectors(dark, GLOW, total);
	};

	return createGesture({ rest: [3, 5.5], start: () => RELEASE_MS + OFF_MS, pose });
};
