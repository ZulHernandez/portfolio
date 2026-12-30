#!/usr/bin/env node
// Modela el gramófono de HUBBUB y lo guarda como .3mf, que también se puede abrir
// y editar en 3D Builder (este script lo sobrescribe si se vuelve a correr):
//
//   node scripts/models/hubbub.mjs
//   npm run model -- src/assets/3d/HUBBUB.3mf
//
// Los colores y lo que va pintado están en hubbub.paint.mjs.

import { COLORS, HORN, place } from "./hubbub.paint.mjs";
import { createShapes } from "./shapes.mjs";
import { write3mf } from "./write3mf.mjs";

const OUTPUT = "src/assets/3d/HUBBUB.3mf";
const UPRIGHT = Math.PI / 2;
const { pieces, loft, oval, box, part } = createShapes(place);

// Caja de madera: zócalo, cuerpo y tapa en una sola pieza, con patas y columnas.
const level = (y, half, color) => ({
	color,
	points: [
		[-half, y, -half],
		[half, y, -half],
		[half, y, half],
		[-half, y, half],
	],
});
loft(
	[
		level(4, 52, COLORS.trim),
		level(12, 52, COLORS.trim),
		level(16, 47, COLORS.trim),
		level(16, 39, COLORS.wood),
		level(37, 39, COLORS.trim),
		level(37, 48, COLORS.trim),
		level(43, 48, COLORS.trim),
	],
	[COLORS.wood, COLORS.wood]
);
for (const x of [-1, 1]) {
	for (const z of [-1, 1]) {
		box(COLORS.wood, [x * 44 - 7, x * 44 + 7], [0, 4], 7, z * 44);
		box(COLORS.trim, [x * 43 - 2.6, x * 43 + 2.6], [16, 37], 2.6, z * 43);
	}
}

// Disco sobre el plato de metal, que giran juntos.
part("record", () => {
	loft(
		[
			oval(14, { x: 0, y: 43, angle: UPRIGHT, tall: 38 }, COLORS.metal),
			oval(14, { x: 0, y: 46, angle: UPRIGHT, tall: 38 }, COLORS.metal),
		],
		[COLORS.metal, COLORS.record]
	);
	box(COLORS.metal, [-1.2, 1.2], [46, 49.5], 1.2);
});

// Bocina de doble pared: por fuera hasta los pétalos y de regreso por dentro.
const PETALS = 8;
const ring = (along, radius, color, wave = 0) => {
	const at = (extra) => ({
		x: HORN.x - (along + extra) * Math.cos(HORN.rise),
		y: HORN.y + (along + extra) * Math.sin(HORN.rise),
		angle: HORN.rise,
	});
	const tips = oval(PETALS * 2, { ...at(wave * 0.12), tall: radius + wave }, color).points;
	const dips = oval(PETALS * 2, { ...at(-wave * 0.12), tall: radius - wave }, color).points;
	return { color, points: tips.map((point, i) => (i % 2 ? dips[i] : point)) };
};
part("horn", () =>
	loft(
		[
			ring(0, 6.5, COLORS.horn),
			ring(40, 9.5, COLORS.horn),
			ring(74, 18, COLORS.horn),
			ring(96, 33, COLORS.horn, 1.4),
			ring(HORN.length, 58.5, COLORS.bell, 5),
			ring(95, 31, COLORS.bell, 1.4),
			ring(72, 15.5, COLORS.bell),
		],
		[COLORS.horn, COLORS.throat]
	)
);

// Codo y soporte que sostienen la bocina por detrás. Las piezas se tocan sin
// encimarse: dos superficies casi en el mismo lugar parpadean al girar.
loft(
	[
		[50, 52, UPRIGHT, 5.5],
		[50, 64, UPRIGHT * 0.85, 6],
		[47.5, 70, UPRIGHT * 0.5, 7.2],
		[HORN.x, HORN.y, HORN.rise, 7.6],
	].map(([x, y, angle, tall]) => oval(6, { x, y, angle, tall }, COLORS.horn)),
	[COLORS.horn, COLORS.horn]
);
box(COLORS.bracket, [46.5, 54], [18, 52], 4);

// Brazo con la cápsula apoyada en el disco.
loft(
	[
		[49, 57, 2],
		[38, 54, 11],
		[27, 57.5, 16],
		[19, 53, 16],
	].map(([x, y, z]) => oval(5, { x, y, z, tall: 2.4 }, COLORS.horn)),
	[COLORS.horn, COLORS.horn]
);
loft(
	[20, 15.5].map((x) => oval(8, { x, y: 52.6, z: 16, tall: 6.8 }, COLORS.soundbox)),
	[COLORS.metal, COLORS.soundbox]
);

// Manivela a un costado.
part("crank", () => {
	box(COLORS.metal, [-1.5, 1.5], [25, 28], 8.85, 47.85);
	box(COLORS.metal, [-1.5, 1.5], [12, 28], 1.3, 58);
	box(COLORS.wood, [-2.2, 2.2], [11, 15.4], 5, 63);
});

write3mf(OUTPUT, Object.values(COLORS), pieces);
