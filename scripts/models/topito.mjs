#!/usr/bin/env node
// Modela la máquina de escribir de Topito Writer, en homenaje a las que guardan la
// partida en los survival horror de PS1, y la guarda como .3mf, que también se
// puede abrir y editar en 3D Builder (este script lo sobrescribe si se vuelve a
// correr):
//
//   node scripts/models/topito.mjs
//   npm run model -- src/assets/3d/TOPITO.3mf
//
// Los colores y lo que va pintado están en topito.paint.mjs.

import { BASKET, COLORS, KEYS, SHEET, place } from "./topito.paint.mjs";
import { createShapes } from "./shapes.mjs";
import { write3mf } from "./write3mf.mjs";

const OUTPUT = "src/assets/3d/TOPITO.3mf";
const { pieces, loft, box, rod, part } = createShapes(place);

// Perfil visto de lado, extruido a lo ancho.
const extrude = (color, profile, z0, z1) =>
	loft([z0, z1].map((z) => ({ color, points: profile.map(([x, y]) => [x, y, z]) })), [color, color]);

// Cilindro entre dos secciones [posición, radio]; `at` pone cada punto en su lugar.
const turned = (color, sides, sections, at) =>
	loft(
		sections.map(([along, radius]) => ({
			color,
			points: Array.from({ length: sides }, (_, i) => {
				const turn = ((i + 0.5) / sides) * Math.PI * 2;
				return at(along, Math.cos(turn) * radius, Math.sin(turn) * radius);
			}),
		})),
		[color, color]
	);

// Quita de la última pieza la tapa de la primera sección, que nunca se ve.
const dropFirstCap = (sides) => {
	const piece = pieces[pieces.length - 1];
	piece.triangles = piece.triangles.filter(({ corners }) => corners.some((corner) => corner >= sides));
};

// Base, cuerpo y costados que bajan hacia el teclado.
box(COLORS.body, [-50, 44], [0, 8], 45);
extrude(COLORS.body, [[-7, 8], [-10, 32], [-2, 50], [8, 54], [38, 54], [42, 8]], -42, 42);
for (const side of [-1, 1]) {
	extrude(COLORS.body, [[-48, 8], [-46, 17], [-10, 37], [-7, 8]], side * 40, side * 45);
}

// Teclado.
extrude(COLORS.deck, [[-45, 8], [-45, 12], [-9, 29], [-7, 8]], -40, 40);
KEYS.forEach(({ x, y, z }, i) =>
	part(`key${i}`, () => {
		turned(COLORS.key, 6, [[y - 5, 3.4], [y, 4.8]], (up, a, b) => [x + a, up, z + b]);
		dropFirstCap(6);
	})
);
box(COLORS.key, [-46, -41.5], [10, 17], 24);

// Canasta de tipos: medio abanico recargado en el frente del cuerpo.
const fan = (out) => ({
	color: COLORS.metal,
	points: [-90, -54, -18, 18, 54, 90].map((degrees) => {
		const turn = (degrees * Math.PI) / 180;
		const up = Math.cos(turn) * 17;
		return [-9.6 + up * 0.444 - out, BASKET.y + up + out * 0.4, Math.sin(turn) * BASKET.radius];
	}),
});
loft([fan(0), fan(1.6)], [COLORS.metal, COLORS.metal]);
dropFirstCap(6);

// Placa de latón y carretes con la cinta.
box(COLORS.brass, [-51, -49], [2, 6], 13);
for (const side of [-1, 1]) {
	turned(COLORS.ribbon, 6, [[52, 9], [58, 9]], (up, a, b) => [4 + a, up, side * 30 + b]);
	dropFirstCap(6);
}

// Carro, con todo lo que se desliza junto: rodillo, perillas, hoja y palanca.
part("carriage", () => {
	box(COLORS.metal, [14, 38], [54, 59], 50);
	turned(COLORS.platen, 8, [[-49, 8], [49, 8]], (z, a, b) => [25 + a, 66 + b, z]);
	for (const side of [-1, 1]) {
		turned(COLORS.deck, 6, [[side * 49, 6], [side * 56, 6]], (z, a, b) => [25 + a, 66 + b, z]);
		dropFirstCap(6);
	}

	// Hoja que sale del rodillo y se curva hacia atrás.
	const sheet = ([x, y]) => ({
		color: COLORS.paper,
		points: [[x, y, -30], [x, y, 30], [x + 0.8, y, 30], [x + 0.8, y, -30]],
	});
	loft(SHEET.map(sheet), [COLORS.paper, COLORS.paper]);
	rod(COLORS.metal, [16.5, 74, -44], [16.5, 74, 44], 0.9);

	// Palanca de retorno, del lado izquierdo de quien escribe.
	rod(COLORS.metal, [20, 60, -48], [2, 70, -58], 1.3);
	rod(COLORS.metal, [3, 69.5, -57.5], [-12, 70, -58], 1.9);
});

write3mf(OUTPUT, Object.values(COLORS), pieces);
