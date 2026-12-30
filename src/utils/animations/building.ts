import { MathUtils } from "three";
import type { CreateAnimation } from ".";
import { createGesture } from "./gesture";

// Un bloque de GLUE se levanta, da una vuelta y encaja de nuevo con un rebote.

// `lift` libra a los bloques de al lado antes de que gire, en las medidas del .glb,
// donde el modelo mide 2.
const BLOCKS = [
	{ name: "pink", lift: 0.5, axis: "y" },
	{ name: "cube", lift: 0.27, axis: "y" },
	{ name: "round", lift: 0.24, axis: "y" },
	// La dona está suelta: da una voltereta.
	{ name: "ring", lift: 0.3, axis: "x" },
] as const;

const LIFT_MS = 420;
const TURN_MS = 620;
const DROP_MS = 260;
const BOUNCE_MS = 190;
const BOUNCE = 0.045;

export const createBuilding: CreateAnimation = ({ part }) => {
	const blocks = BLOCKS.map((block) => {
		const object = part(block.name);
		return { ...block, object, floor: object.position.y };
	});
	let block = blocks[0];
	let turn = Math.PI * 2;

	const start = () => {
		const others = blocks.filter((other) => other !== block);
		block = others[MathUtils.randInt(0, others.length - 1)];
		turn = Math.PI * 2 * (Math.random() < 0.5 ? -1 : 1);
		return LIFT_MS + TURN_MS + DROP_MS + BOUNCE_MS;
	};

	const pose = (ms: number) => {
		const { object, floor, lift, axis } = block;
		const up = MathUtils.clamp(ms / LIFT_MS, 0, 1);
		const down = MathUtils.clamp((ms - LIFT_MS - TURN_MS) / DROP_MS, 0, 1);
		const bounce = MathUtils.clamp((ms - LIFT_MS - TURN_MS - DROP_MS) / BOUNCE_MS, 0, 1);
		// Sube frenando y cae acelerando.
		const height = lift * (1 - (1 - up) ** 2) * (1 - down ** 2);
		object.position.y = floor + height + BOUNCE * 4 * bounce * (1 - bounce);
		const turned = MathUtils.smootherstep(ms - LIFT_MS, 0, TURN_MS);
		object.rotation[axis] = turned < 1 ? turn * turned : 0;
	};

	return createGesture({ rest: [3, 6], start, pose });
};
