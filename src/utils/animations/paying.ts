import { MathUtils, Vector3 } from "three";
import type { CreateAnimation } from ".";
import { createGesture } from "./gesture";

// Un brillo cruza la tarjeta de Activa hacia el chip, que destella dos veces, como
// en un pago aprobado.

const CHIP = "C39C7E";
// A lo largo de la tarjeta, un poco en diagonal (ver la pose en activa.paint.mjs).
const ALONG = new Vector3(0.67, 0.72, 0.17).normalize();
const EDGE = 1.35; // más allá de las esquinas
const SWEEP_MS = 850;
const FLASH_AT_MS = 640; // el brillo llega al chip
const FLASH_MS = 230;
const FLASHES = 2;
const FLASH = new Vector3(1.9, 1.75, 1.35);

export const createPaying: CreateAnimation = ({ sweep, tint }) => {
	const chip = tint(CHIP);
	const calm = chip.clone();
	const away = sweep.w;
	const duration = Math.max(SWEEP_MS, FLASH_AT_MS + FLASH_MS * FLASHES);
	sweep.set(ALONG.x, ALONG.y, ALONG.z, away);

	const pose = (ms: number) => {
		sweep.w = ms < SWEEP_MS ? MathUtils.lerp(EDGE, -EDGE, ms / SWEEP_MS) : away;
		const flash = MathUtils.clamp((ms - FLASH_AT_MS) / FLASH_MS, 0, FLASHES);
		chip.lerpVectors(calm, FLASH, Math.sin((flash % 1) * Math.PI));
	};

	return createGesture({ rest: [2.5, 5], start: () => duration, pose });
};
