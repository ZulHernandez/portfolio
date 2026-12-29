#!/usr/bin/env node
// Modela el carrito de Galería y lo guarda como .3mf, que también se puede abrir
// y editar en 3D Builder (este script lo sobrescribe si se vuelve a correr):
//
//   node scripts/models/galeria.mjs
//   npm run model -- src/assets/3d/GALERIA.3mf
//
// Las medidas de la canasta, los colores y la malla están en galeria.paint.mjs.

import { BASKET, COLORS, place } from "./galeria.paint.mjs";
import { createShapes } from "./shapes.mjs";
import { write3mf } from "./write3mf.mjs";

const OUTPUT = "src/assets/3d/GALERIA.3mf";
const { pieces, loft, box, rod } = createShapes(place);
const mirror = ([x, y, z]) => [x, y, -z];
const { frontBottom, rearBottom, frontTop, rearTop } = BASKET;

// Paneles de malla: placas muy delgadas, para que el modelo siga siendo cerrado.
const panel = (corners, [dx, dy, dz]) => {
	const layer = (sign) => ({
		color: COLORS.mesh,
		points: corners.map(([x, y, z]) => [x + dx * sign, y + dy * sign, z + dz * sign]),
	});
	loft([layer(-1), layer(1)], [COLORS.mesh, COLORS.mesh]);
};
const THIN = 0.2;
panel([frontBottom, rearBottom, rearTop, frontTop], [0, 0, THIN]);
panel([frontBottom, rearBottom, rearTop, frontTop].map(mirror), [0, 0, THIN]);
panel([frontBottom, frontTop, mirror(frontTop), mirror(frontBottom)], [THIN, 0, 0]);
panel([rearBottom, rearTop, mirror(rearTop), mirror(rearBottom)], [THIN, 0, 0]);
panel([frontBottom, rearBottom, mirror(rearBottom), mirror(frontBottom)], [0, THIN, 0]);

// Orillas de la canasta.
const EDGE = 1;
for (const [from, to] of [
	[frontTop, rearTop],
	[frontBottom, rearBottom],
	[frontBottom, frontTop],
	[rearBottom, rearTop],
]) {
	rod(COLORS.chrome, from, to, EDGE);
	rod(COLORS.chrome, mirror(from), mirror(to), EDGE);
}
for (const point of [frontTop, rearTop, frontBottom, rearBottom]) {
	rod(COLORS.chrome, point, mirror(point), EDGE);
}

// Base: barra al frente, dos largueros y las patas que suben a la canasta.
const BASE = 12;
const WIDE = 27;
const frontFoot = [-43, BASE, WIDE];
const rearFoot = [34, BASE, WIDE];
rod(COLORS.chrome, frontFoot, mirror(frontFoot), 1.2);
for (const side of [(point) => point, mirror]) {
	rod(COLORS.chrome, side(frontFoot), side(rearFoot), 1.2);
	rod(COLORS.chrome, side(rearFoot), side(rearBottom), 1.1);
	rod(COLORS.chrome, side(frontFoot), side(frontBottom), 1.1);
}

// Ruedas con su horquilla.
const RADIUS = 5.2;
for (const x of [-37, 28]) {
	for (const z of [-WIDE, WIDE]) {
		box(COLORS.caster, [x - 4, x + 4], [6.5, BASE + 0.4], 3, z);
		const disc = (depth) => ({
			color: COLORS.wheel,
			points: Array.from({ length: 8 }, (_, i) => {
				const turn = ((i + 0.5) / 8) * Math.PI * 2;
				const drop = RADIUS * Math.cos(Math.PI / 8);
				return [x + Math.sin(turn) * RADIUS, drop + Math.cos(turn) * RADIUS, z + depth];
			}),
		});
		loft([disc(-2), disc(2)], [COLORS.wheel, COLORS.wheel]);
	}
}

// Manija roja con sus dos soportes.
for (const z of [-13, 13]) rod(COLORS.chrome, [rearTop[0], rearTop[1], z], [54, 84, z], 1);
const grip = (z, top, half) => ({
	color: COLORS.handle,
	points: [
		[55 - half, 82.5, z],
		[55 + half, 82.5, z],
		[55 + half, top, z],
		[55 - half, top, z],
	],
});
loft([grip(-20, 87, 2.4), grip(-11, 90, 3.4), grip(11, 90, 3.4), grip(20, 87, 2.4)], [
	COLORS.handle,
	COLORS.handle,
]);

write3mf(OUTPUT, Object.values(COLORS), pieces);
