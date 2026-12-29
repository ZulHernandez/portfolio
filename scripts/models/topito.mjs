#!/usr/bin/env node
// Modela a Topito, el topo con lentes y lápiz, y lo guarda como .3mf, que también
// se puede abrir y editar en 3D Builder (este script lo sobrescribe si se vuelve
// a correr):
//
//   node scripts/models/topito.mjs
//   npm run model -- src/assets/3d/TOPITO.3mf
//
// Los colores y lo que va pintado están en topito.paint.mjs.

import { COLORS, GLASSES, place } from "./topito.paint.mjs";
import { createShapes } from "./shapes.mjs";
import { write3mf } from "./write3mf.mjs";

const OUTPUT = "src/assets/3d/TOPITO.3mf";
const UPRIGHT = Math.PI / 2;
const { pieces, loft, oval, box, rod } = createShapes(place);

// Cuerpo y cabeza, de los pies a la coronilla.
loft(
	[
		[4, 0, 17, 18],
		[14, 0, 25, 26],
		[32, 0, 27, 28],
		[50, 0, 22, 24],
		[64, -2, 16, 18],
		[80, -4, 19, 22],
		[95, -3, 15, 17],
		[103, -2, 7, 8],
	].map(([y, x, tall, wide]) => oval(8, { x, y, angle: UPRIGHT, tall, wide }, COLORS.fur)),
	[COLORS.fur, COLORS.fur]
);

// Hocico largo y nariz.
loft(
	[
		[-12, 75, 13],
		[-28, 75, 9.5],
		[-46, 77, 5],
	].map(([x, y, tall]) => oval(8, { x, y, tall }, COLORS.snout)),
	[COLORS.snout, COLORS.snout]
);
loft(
	[
		[-45, 4],
		[-49, 6.5],
		[-54, 3.5],
	].map(([x, tall]) => oval(6, { x, y: 78, tall }, COLORS.nose)),
	[COLORS.nose, COLORS.nose]
);

// Lentes: dos aros con su cristal, el puente y las patillas.
for (const side of [-1, 1]) {
	const z = side * GLASSES.z;
	const ring = (x, radius) =>
		oval(8, { x, y: GLASSES.y, z, tall: radius }, COLORS.frame);
	const { x, radius } = GLASSES;
	loft([ring(x, radius - 1.6), ring(x - 3, radius - 1.6), ring(x - 3, radius + 1.4), ring(x, radius + 1.4)]);
	loft(
		[ring(x - 0.4, radius - 1.4), ring(x - 1.8, radius - 1.4)].map((section) => ({ ...section, color: COLORS.lens })),
		[COLORS.lens, COLORS.lens]
	);
	rod(COLORS.frame, [x - 1, GLASSES.y + 2, side * 20.6], [3, GLASSES.y + 1, side * 21.4], 1.2);
}
rod(COLORS.frame, [GLASSES.x - 1.5, GLASSES.y + 3, -1.4], [GLASSES.x - 1.5, GLASSES.y + 3, 1.4], 1.3);

// Brazos hacia el lápiz, que sostiene con las dos manos.
for (const side of [-1, 1]) {
	loft(
		[
			{ x: -8, y: 54, z: side * 21, tall: 6, wide: 5 },
			{ x: -26, y: 46, z: side * 17, tall: 5, wide: 4.5 },
			{ x: -37, y: 47, z: side * 6.5, tall: 5.5, wide: 4 },
		].map((part) => oval(5, part, COLORS.paw)),
		[COLORS.paw, COLORS.paw]
	);
	box(COLORS.paw, [-27, 6], [0, 5], 8, side * 13);
}

// Lápiz inclinado, con la punta hacia abajo.
const TILT = (62 * Math.PI) / 180;
const pencil = (along, tall, color) =>
	oval(6, { x: -40 - Math.cos(TILT) * along, y: 47 - Math.sin(TILT) * along, angle: -TILT, tall }, color);
loft(
	[
		pencil(-24, 3.8, COLORS.nose),
		pencil(-17, 3.8, COLORS.pencil),
		pencil(20, 3.8, COLORS.wood),
		pencil(29, 1.4, COLORS.tip),
		pencil(32, 0.3, COLORS.tip),
	],
	[COLORS.nose, COLORS.tip]
);

// Pelos parados.
for (const [x, z] of [
	[-8, -3.5],
	[5, 3.5],
]) {
	rod(COLORS.fur, [x / 3 - 2, 101, z / 3], [x - 2, 108, z], 0.7);
}

write3mf(OUTPUT, Object.values(COLORS), pieces);
