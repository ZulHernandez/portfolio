#!/usr/bin/env node
// Modela la tarjeta de Activa y la guarda como .3mf, que también se puede abrir
// y editar en 3D Builder (este script la sobrescribe si se vuelve a correr):
//
//   node scripts/models/activa.mjs
//   npm run model -- src/assets/3d/ACTIVA.3mf
//
// Las medidas y lo que va pintado están en activa.paint.mjs.

import { CHIP, COLORS, HALF, outline, place } from "./activa.paint.mjs";
import { write3mf } from "./write3mf.mjs";

const OUTPUT = "src/assets/3d/ACTIVA.3mf";

// Placa plana y simétrica: `top` es su orilla de arriba, de izquierda a derecha.
const plate = ({ face, rim }, top, middle, back, front) => {
	const vertices = top.flatMap(([x, y]) =>
		[
			[x, middle + y, front],
			[x, middle - y, front],
			[x, middle + y, back],
			[x, middle - y, back],
		].map(place)
	);
	const quad = (color, a, b, c, d) => [
		{ color, corners: [a, b, c] },
		{ color, corners: [a, c, d] },
	];
	const last = vertices.length - 4;
	const triangles = [
		...quad(rim, 0, 2, 3, 1),
		...quad(rim, last + 1, last + 3, last + 2, last),
	];
	for (let i = 0; i < last; i += 4) {
		const j = i + 4;
		triangles.push(
			...quad(face, i + 1, j + 1, j, i), // frente
			...quad(face, i + 2, j + 2, j + 3, i + 3), // atrás
			...quad(rim, i, j, j + 2, i + 2), // arriba
			...quad(rim, i + 3, j + 3, j + 1, i + 1) // abajo
		);
	}
	return { vertices, triangles };
};

const chip = [
	[CHIP.x - CHIP.half, CHIP.half],
	[CHIP.x + CHIP.half, CHIP.half],
];
const pieces = [
	plate({ face: COLORS.card, rim: COLORS.rim }, outline, 0, -HALF.z, HALF.z),
	plate({ face: COLORS.chip, rim: COLORS.chip }, chip, CHIP.y, HALF.z - 0.5, HALF.z + CHIP.z),
];

write3mf(OUTPUT, Object.values(COLORS), pieces);
