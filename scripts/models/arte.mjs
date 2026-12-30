#!/usr/bin/env node
// Modela el monitor de tubo y el mouse de Arte y automatización y lo guarda como .3mf, que
// también se puede abrir y editar en 3D Builder (este script lo sobrescribe si se
// vuelve a correr):
//
//   node scripts/models/arte.mjs
//   npm run model -- src/assets/3d/ARTE.3mf
//
// Los colores y lo que se ve en la pantalla están en arte.paint.mjs.

import { BUTTONS, COLORS, MOUSE, SCREEN, place } from "./arte.paint.mjs";
import { createShapes } from "./shapes.mjs";
import { write3mf } from "./write3mf.mjs";

const OUTPUT = "src/assets/3d/ARTE.3mf";
const { loft, box, part, pieces } = createShapes(place);

// Rectángulo con esquinas recortadas; `bow` abomba hacia el frente los bordes de
// arriba y de abajo.
const frame = (color, x, half, [low, high], cut, bow = 0) => ({
	color,
	points: [
		[0, low],
		[half - cut, low],
		[half, low + cut],
		[half, high - cut],
		[half - cut, high],
		[0, high],
		[cut - half, high],
		[-half, high - cut],
		[-half, low + cut],
		[cut - half, low],
	].map(([z, y]) => [z === 0 ? x - bow : x, y, z]),
});

// Una sola pieza, de la espalda a la pantalla. El marco se hunde en pendiente a los
// lados de la pantalla y casi recto arriba y abajo.
const { half, y } = SCREEN;
loft(
	[
		frame(COLORS.back, 48, 27, [30, 80], 6),
		frame(COLORS.back, 38, 33, [25, 86], 7),
		frame(COLORS.shell, -8, 47, [17, 99], 5),
		frame(COLORS.shell, -26, 50, [14, 102], 4),
		frame(COLORS.shell, -39, 50, [14, 102], 3),
		frame(COLORS.shell, -42, 48.5, [15.5, 100.5], 3, 2),
		frame(COLORS.shell, -42, half + 7, [y[0] - 1.6, y[1] + 1.6], 1, 2),
		frame(COLORS.screen, -36, half, y, 1),
	],
	[COLORS.back, COLORS.screen]
);

// Botones, luz de encendido y botón de encendido, abajo a la derecha.
for (const { z, half: wide, tall, color } of BUTTONS) {
	box(COLORS[color], [-45.2, -41], [22 - tall, 22 + tall], wide, z);
}

// Cuello y base redonda.
const disc = (color, height, radius, x = 0) => ({
	color,
	points: Array.from({ length: 12 }, (_, i) => {
		const turn = ((i + 0.5) / 12) * Math.PI * 2;
		return [x + Math.cos(turn) * radius, height, Math.sin(turn) * radius];
	}),
});
loft(
	[
		disc(COLORS.shell, 0, 31),
		disc(COLORS.shell, 3, 31),
		disc(COLORS.shell, 7, 25),
		disc(COLORS.back, 10, 14),
		disc(COLORS.back, 22, 14),
	],
	[COLORS.shell, COLORS.back]
);
// La tapa de arriba queda dentro de la carcasa.
const base = pieces[pieces.length - 1];
base.triangles = base.triangles.filter(({ corners }) => corners.some((corner) => corner < 48));

// Mouse de dos botones, frente a la pantalla. Los botones, el tramo de adelante, se
// presionan aparte: por dentro, cada mitad lleva su tapa en el corte.
const slice = (color, x, wide, tall) => ({
	color,
	points: [
		[0, -wide],
		[tall * 0.55, -wide],
		[tall, wide * -0.55],
		[tall, wide * 0.55],
		[tall * 0.55, wide],
		[0, wide],
	].map(([y, z]) => [x, y, MOUSE.z + z]),
});
loft(
	[
		slice(COLORS.click, -54, 9.5, 5),
		slice(COLORS.click, -58, 11, 8.5),
		slice(COLORS.mouse, MOUSE.split, 12, 11.5),
		slice(COLORS.mouse, -81, 11.5, 9.5),
		slice(COLORS.mouse, -88, 7.5, 4.5),
	],
	[COLORS.click, COLORS.mouse]
);

const mouse = pieces.pop();
const CUT = 2; // sección donde se dividen
const sides = 6;
const isClick = ({ corners }) => corners.every((corner) => corner < (CUT + 1) * sides);
const lid = Array.from({ length: sides - 2 }, (_, i) => [0, i + 1, i + 2].map((n) => CUT * sides + n));
const split = (name, color, triangles, corners) =>
	part(name, () =>
		pieces.push(
			{ vertices: mouse.vertices, triangles },
			{ vertices: mouse.vertices, triangles: corners.map((list) => ({ color, corners: list })) }
		)
	);
split("click", COLORS.click, mouse.triangles.filter(isClick), lid.map((corners) => corners.toReversed()));
split("mouse", COLORS.mouse, mouse.triangles.filter((triangle) => !isClick(triangle)), lid);

// Cable: rodea la base y se mete por detrás.
const CABLE = [
	[-55, MOUSE.z],
	[-44, 35],
	[-18, 41],
	[14, 36],
	[26, 14],
];
loft(
	CABLE.map(([x, z], i) => {
		// Cada corte sigue la dirección promedio de sus dos tramos.
		const [from, to] = [CABLE[Math.max(0, i - 1)], CABLE[Math.min(CABLE.length - 1, i + 1)]];
		const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
		const [dx, dz] = [(to[1] - from[1]) / length, (from[0] - to[0]) / length];
		return {
			color: COLORS.cable,
			points: [
				[0.3, -1],
				[2.3, -1],
				[2.3, 1],
				[0.3, 1],
			].map(([y, side]) => [x + dx * side, y, z + dz * side]),
		};
	}),
	[COLORS.cable, COLORS.cable]
);

write3mf(OUTPUT, Object.values(COLORS), pieces);
