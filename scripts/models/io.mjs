#!/usr/bin/env node
// Modela la luna Ío y la guarda como .3mf, que también se puede abrir y editar en
// 3D Builder (este script lo sobrescribe si se vuelve a correr):
//
//   node scripts/models/io.mjs
//   npm run model -- src/assets/3d/IO.3mf
//
// Los colores del terreno y los volcanes están en io.paint.mjs.

import { COLORS, RADIUS, place, terrain } from "./io.paint.mjs";
import { write3mf } from "./write3mf.mjs";

const OUTPUT = "src/assets/3d/IO.3mf";

const scale = (v, n) => v.map((value) => value * n);
const add = (...vectors) => [0, 1, 2].map((i) => vectors.reduce((sum, v) => sum + v[i], 0));
const unit = (v) => scale(v, 1 / Math.hypot(...v));

// Esfera: un icosaedro con cada cara dividida en 25 triángulos (500 en total).
const SPLIT = 5;
const G = (1 + Math.sqrt(5)) / 2;
const corners = [
	[-1, G, 0], [1, G, 0], [-1, -G, 0], [1, -G, 0],
	[0, -1, G], [0, 1, G], [0, -1, -G], [0, 1, -G],
	[G, 0, -1], [G, 0, 1], [-G, 0, -1], [-G, 0, 1],
];
const faces = [
	[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
	[1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
	[3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
	[4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
];
const vertices = [];
const known = new Map();
const vertex = (point) => {
	const key = point.map((n) => n.toFixed(4)).join();
	if (!known.has(key)) known.set(key, vertices.push(point) - 1);
	return known.get(key);
};
const triangles = [];
for (const face of faces) {
	const [a, b, c] = face.map((i) => corners[i]);
	const at = (i, j) =>
		scale(unit(add(scale(a, SPLIT - i - j), scale(b, i), scale(c, j))), RADIUS);
	const push = (...points) =>
		triangles.push({
			color: terrain(add(...points)),
			corners: points.map((point) => vertex(place(point))),
		});
	for (let i = 0; i < SPLIT; i++) {
		for (let j = 0; j < SPLIT - i; j++) {
			push(at(i, j), at(i + 1, j), at(i, j + 1));
			if (i + j < SPLIT - 1) push(at(i + 1, j), at(i + 1, j + 1), at(i, j + 1));
		}
	}
}
write3mf(OUTPUT, Object.values(COLORS), [{ vertices, triangles }]);
