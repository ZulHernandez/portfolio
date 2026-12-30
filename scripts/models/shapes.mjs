/**
 * Formas básicas para armar un modelo pieza por pieza. `place` lleva cada punto
 * de las medidas del modelo (X, Y arriba, Z) a 3D Builder.
 */
export const createShapes = (place) => {
	const pieces = [];

	// Une secciones { points, color } y tapa los extremos; `color` es el del tramo que
	// empieza en esa sección, y `caps` el de las tapas. Sin `caps`, la última sección
	// se une con la primera, como en un aro.
	const loft = (sections, caps) => {
		const sides = sections[0].points.length;
		const vertices = sections.flatMap(({ points }) => points.map(([x, y, z]) => place([x, y, z])));
		const triangles = [];
		const add = (color, a, b, c) => triangles.push({ color, corners: [a, b, c] });
		for (let s = 0; s < sections.length - (caps ? 1 : 0); s++) {
			const next = ((s + 1) % sections.length) * sides;
			for (let i = 0; i < sides; i++) {
				const j = (i + 1) % sides;
				const [a, b] = [s * sides + i, s * sides + j];
				const { color } = sections[s];
				add(color, a, b, next + j);
				add(color, a, next + j, next + i);
			}
		}
		const last = (sections.length - 1) * sides;
		for (let i = 1; caps && i < sides - 1; i++) {
			add(caps[0], 0, i + 1, i);
			add(caps[1], last, last + i, last + i + 1);
		}
		// Las caras deben ver hacia afuera, sin importar el sentido de las secciones.
		const volume = triangles.reduce((sum, { corners }) => {
			const [a, b, c] = corners.map((i) => vertices[i]);
			return (
				sum +
				a[0] * (b[1] * c[2] - b[2] * c[1]) -
				a[1] * (b[0] * c[2] - b[2] * c[0]) +
				a[2] * (b[0] * c[1] - b[1] * c[0])
			);
		}, 0);
		if (volume < 0) triangles.forEach(({ corners }) => corners.reverse());
		pieces.push({ vertices, triangles });
	};

	// Óvalo de `sides` lados perpendicular al eje, que baja `angle` respecto al piso.
	const oval = (sides, { x, y, z = 0, angle = 0, tall, wide = tall }, color) => ({
		color,
		points: Array.from({ length: sides }, (_, i) => {
			const turn = ((i + 0.5) / sides) * Math.PI * 2;
			const up = Math.cos(turn) * tall;
			return [x + Math.sin(angle) * up, y + Math.cos(angle) * up, z + Math.sin(turn) * wide];
		}),
	});
	const box = (color, [x0, x1], [y0, y1], half, z = 0) => {
		const side = (x) => ({
			color,
			points: [
				[x, y0, z - half],
				[x, y1, z - half],
				[x, y1, z + half],
				[x, y0, z + half],
			],
		});
		loft([side(x0), side(x1)], [color, color]);
	};

	/** Varilla cuadrada entre dos puntos. */
	const rod = (color, from, to, half) => {
		const unit = (v) => v.map((n) => n / Math.hypot(...v));
		const cross = (a, b) => [
			a[1] * b[2] - a[2] * b[1],
			a[2] * b[0] - a[0] * b[2],
			a[0] * b[1] - a[1] * b[0],
		];
		const along = unit(to.map((n, i) => n - from[i]));
		const side = unit(cross(along, Math.abs(along[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
		const up = cross(side, along);
		const end = (center) => ({
			color,
			points: [
				[-1, -1],
				[-1, 1],
				[1, 1],
				[1, -1],
			].map(([s, u]) => center.map((n, i) => n + (side[i] * s + up[i] * u) * half)),
		});
		loft([end(from), end(to)], [color, color]);
	};

	/** Las piezas que agrega `build` forman una parte que se puede mover aparte. */
	const part = (name, build) => {
		const first = pieces.length;
		build();
		for (const piece of pieces.slice(first)) piece.part = name;
	};

	return { pieces, loft, oval, box, rod, part };
};
