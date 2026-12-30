#!/usr/bin/env node
// Modela el conector de MoviLidad y lo guarda como .3mf, que también se puede
// abrir y editar en 3D Builder (este script lo sobrescribe si se vuelve a correr):
//
//   node scripts/models/movilidad.mjs
//   npm run model -- src/assets/3d/MOVILIDAD.3mf
//
// Los colores y lo que va pintado están en movilidad.paint.mjs.

import { COLORS, GRIP, HANDLE, TIP_RADIUS, floor, place } from "./movilidad.paint.mjs";
import { createShapes } from "./shapes.mjs";
import { write3mf } from "./write3mf.mjs";

const OUTPUT = "src/assets/3d/MOVILIDAD.3mf";
const { pieces, loft, oval, box, part } = createShapes(([x, y, z]) => place([x, y - floor, z]));

// Boquilla hueca: por fuera hasta la orilla y de regreso por dentro.
const NOSE = 12;
const mouth = -40;
const deep = -26;
loft(
	[
		oval(NOSE, { x: -2, y: 0, tall: 22 }, COLORS.barrel),
		oval(NOSE, { x: mouth, y: 0, tall: 22 }, COLORS.barrel),
		oval(NOSE, { x: mouth, y: 0, tall: 18.4 }, COLORS.inside),
		oval(NOSE, { x: deep, y: 0, tall: 18.4 }, COLORS.inside),
	],
	[COLORS.barrel, COLORS.inside]
);
box(COLORS.barrel, [mouth - 0.5, -24], [-25.5, -20.5], 3.5);

// Contactos: tres grandes con metal y dos chicos.
[
	[8, -7.6, 4, COLORS.contact],
	[8, 7.6, 4, COLORS.contact],
	[-10, 0, 4, COLORS.contact],
	[-1.5, -11.4, 2.7, COLORS.pin],
	[-1.5, 11.4, 2.7, COLORS.pin],
].forEach(([y, z, radius, tip], i) => {
	const at = (x) => oval(6, { x, y, z, tall: radius }, COLORS.pin);
	// Cada uno en su parte, para encenderse por separado.
	part(`contact${i}`, () => loft([at(mouth + 3), at(deep + 0.5)], [tip, COLORS.pin]));
});

// Marco entre la boquilla y el cuerpo, con sus tornillos.
loft(
	[
		oval(10, { x: -3, y: 0, tall: 29, wide: 24.5 }, COLORS.frame),
		oval(10, { x: 5, y: 0, tall: 29, wide: 24.5 }, COLORS.frame),
	],
	[COLORS.frame, COLORS.frame]
);
box(COLORS.screw, [-4.2, -2], [15.5, 19.5], 2, -14.5);
box(COLORS.screw, [-4.2, -2], [15.5, 19.5], 2, 14.5);

// Cuerpo y mango en una sola pieza.
const { angle } = HANDLE;
loft(
	[
		{ x: 4, y: 0, angle: 0, tall: 27, wide: 22 },
		{ x: 30, y: 0, angle: 0, tall: 26, wide: 22 },
		{ x: 48, y: 0, angle: angle * 0.2, tall: 24.5, wide: 19.5 },
		{ x: 60, y: -3, angle: angle * 0.6, tall: 22, wide: 17 },
		{ x: 70, y: -11, angle: angle * 0.95, tall: 19, wide: 16.5 },
		{ x: 87, y: -26.2, angle, tall: 20.5, wide: 19 },
		{ x: 100, y: -37.9, angle, tall: 19.5, wide: 18.5 },
		{ x: HANDLE.x, y: HANDLE.y, angle, tall: 16.5, wide: 16.5 },
	].map((section) => oval(10, section, COLORS.body)),
	[COLORS.body, COLORS.body]
);

// Punta del mango: collar y salida del cable.
const grip = (along, radius) =>
	oval(
		10,
		{
			x: HANDLE.x + along * Math.cos(angle),
			y: HANDLE.y - along * Math.sin(angle),
			angle,
			tall: radius,
		},
		COLORS.grip
	);
loft(
	[grip(-0.5, 17.3), grip(GRIP.collar, 16.6), grip(GRIP.collar, 14.6), grip(GRIP.length, TIP_RADIUS)],
	[COLORS.grip, COLORS.frame]
);

// Palanca con su seguro: se mueven juntos.
part("lever", () => {
	// Palanca: sigue el lomo del cuerpo y baja por detrás.
	loft(
		[
			[1, 32, 11],
			[34, 31.5, 11],
			[51, 29, 11],
			[68, 20, 10],
			[82, 6, 6],
		].map(([x, top, depth], i, all) => {
			const [from, to] = [all[Math.max(0, i - 1)], all[Math.min(all.length - 1, i + 1)]];
			const lean = Math.atan2(from[1] - to[1], to[0] - from[0]);
			const [down, back] = [Math.cos(lean) * depth, Math.sin(lean) * depth];
			return {
				color: COLORS.lever,
				points: [
					[x - back, top - down, -8],
					[x, top, -6.5],
					[x, top, 6.5],
					[x - back, top - down, 8],
				],
			};
		}),
		[COLORS.lever, COLORS.lever]
	);
	// Seguro sobre la boquilla, con el gancho al frente.
	box(COLORS.lever, [-29, 2], [27, 33.5], 8);
	box(COLORS.lever, [-29, -21], [21, 27.5], 5);
});

write3mf(OUTPUT, Object.values(COLORS), pieces);
