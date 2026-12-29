#!/usr/bin/env node
// Modela los lentes de Gook y los guarda como .3mf, que también se puede abrir y
// editar en 3D Builder (este script lo sobrescribe si se vuelve a correr):
//
//   node scripts/models/gook.mjs
//   npm run model -- src/assets/3d/GOOK.3mf
//
// Los colores y la postura están en gook.paint.mjs.

import { COLORS, place } from "./gook.paint.mjs";
import { createShapes } from "./shapes.mjs";
import { write3mf } from "./write3mf.mjs";

const OUTPUT = "src/assets/3d/GOOK.3mf";
const { pieces, loft, oval, box, rod } = createShapes(place);

const SIDES = 16;
const LENS = 34; // del centro al centro de cada cristal
const around = (z, radius, turn, x = 0) => [
	x,
	Math.cos(turn) * radius,
	z + Math.sin(turn) * radius,
];

for (const side of [-1, 1]) {
	const center = side * LENS;
	const turns = Array.from({ length: SIDES }, (_, i) => ((i + 0.5) / SIDES) * Math.PI * 2);

	// Aro de sección triangular: la punta de adentro sostiene el cristal.
	loft(
		turns.map((turn) => ({
			color: COLORS.frame,
			points: [
				around(center, 19.4, turn),
				around(center, 23, turn, -2.2),
				around(center, 23, turn, 2.2),
			],
		}))
	);
	const glass = (x) => ({
		color: COLORS.lens,
		points: turns.map((turn) => around(center, 20.6, turn, x)),
	});
	loft([glass(-0.5), glass(0.5)], [COLORS.lens, COLORS.lens]);

	// Segundo aro, solo por debajo: sale junto a la nariz y vuelve hacia afuera.
	const ARC = [
		[-75, 22.4],
		[-105, 26],
		[-140, 27],
		[-175, 27],
		[-205, 26],
		[-230, 22.4],
	];
	loft(
		ARC.map(([degrees, radius]) => {
			const turn = (side * degrees * Math.PI) / 180;
			return {
				color: COLORS.frame,
				points: [
					around(center, radius - 1.1, turn, 0.4),
					around(center, radius + 1.1, turn, -1),
					around(center, radius + 1.1, turn, 1.8),
				],
			};
		}),
		[COLORS.frame, COLORS.frame]
	);

	// Bisagra y patilla: varilla ancha, alambre y terminal que baja tras la oreja.
	const hinge = side * 58.5;
	box(COLORS.frame, [-2.6, 5], [4.5, 11], 3, hinge);
	rod(COLORS.frame, [4, 8, hinge], [70, 8, hinge], 1.7);
	rod(COLORS.frame, [69, 8, hinge], [84, 8, hinge], 1.1);
	loft(
		[
			[82, 8, 0, 2, 0],
			[98, 7, 0.25, 2.7, 0],
			[107, 2, 0.8, 2.8, 0.7],
			[127, -24, 0.95, 3.6, 4],
		].map(([x, y, angle, tall, inward]) =>
			oval(4, { x, y, z: hinge - side * inward, angle, tall, wide: 2.7 }, COLORS.tip)
		),
		[COLORS.tip, COLORS.tip]
	);

	// Plaqueta que descansa en la nariz.
	box(COLORS.pad, [4, 7.5], [-8, 2], 1.3, side * 10.5);
}

// Puente.
const [foot, top] = [
	[0, 4, 12.5],
	[-1.5, 13, 8],
];
const mirror = ([x, y, z]) => [x, y, -z];
rod(COLORS.frame, foot, top, 1.4);
rod(COLORS.frame, mirror(foot), mirror(top), 1.4);
rod(COLORS.frame, [top[0], top[1], top[2] + 1], [top[0], top[1], -top[2] - 1], 1.4);

write3mf(OUTPUT, Object.values(COLORS), pieces);
