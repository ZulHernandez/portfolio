// Superficie de Ío, la luna volcánica de Júpiter: llanuras de azufre, polos
// oscuros, volcanes y el anillo rojo de Pele. `npm run model` busca este archivo
// por el nombre del modelo.
//
// Milímetros: el frente ve hacia -X, Y = arriba. El centro de la luna es el origen.

export const COLORS = {
	sulfur: "#EBC548",
	frost: "#F6EBB4",
	orange: "#DB8A30",
	rust: "#A3532A",
};

export const RADIUS = 50;

const unit = (v) => v.map((n) => n / Math.hypot(...v));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Pele: mancha oscura con un anillo rojizo alrededor. */
const PELE = unit([-0.86, -0.18, 0.3]);
const RING = { from: 0.3, to: 0.52 };

/** Volcanes [dirección, radio en radianes]. */
const VOLCANOES = [
	[PELE, 0.17],
	[unit([-0.62, 0.62, -0.3]), 0.07],
	[unit([-0.8, 0.1, -0.5]), 0.11],
	[unit([-0.6, 0.5, 0.55]), 0.06],
	[unit([-0.35, -0.62, 0.65]), 0.07],
	[unit([-0.9, -0.42, -0.2]), 0.05],
	[unit([-0.45, 0.2, 0.85]), 0.1],
	[unit([-0.5, -0.55, -0.6]), 0.09],
	[unit([-0.1, 0.45, -0.9]), 0.12],
	[unit([0.8, 0.25, 0.45]), 0.14],
	[unit([0.7, -0.35, -0.55]), 0.11],
	[unit([0.2, -0.4, 0.88]), 0.12],
	[unit([0.85, 0.5, -0.3]), 0.09],
];

const angle = (a, b) => Math.acos(Math.min(1, Math.max(-1, dot(a, b))));
const blotches = ([x, y, z]) =>
	Math.sin(6.3 * x + 1.3) * Math.sin(5.7 * y - 0.6) +
	Math.sin(8.3 * z + 3.1 * x) * 0.7 +
	Math.sin(11.9 * y + 9.1 * z) * 0.45;

/** Color de una cara según su centro. */
export const terrain = (center) => {
	const direction = unit(center);
	const pele = angle(direction, PELE);
	if (pele > RING.from && pele < RING.to) return COLORS.orange;
	const latitude = Math.abs(direction[1]) + blotches(direction) * 0.05;
	if (latitude > 0.86) return COLORS.rust;
	if (latitude > 0.72) return COLORS.orange;
	const patch = blotches(direction);
	return patch > 0.45 ? COLORS.frost : patch < -0.9 ? COLORS.orange : COLORS.sulfur;
};

/** De las medidas del modelo a 3D Builder, donde Z es hacia arriba. */
export const place = ([x, y, z]) => [x, -z, y];

export const density = 48;
export const grain = 0.1;
export const sizes = [256];

/** Cuánto se aclara (> 1) u oscurece (< 1) el color en ese punto. */
export const paint = ({ point: [x, side, y] }) => {
	const direction = unit([x, y, -side]);
	for (const [volcano, size] of VOLCANOES) {
		const distance = angle(direction, volcano) + 0.02 * Math.sin(x * 1.3 + y * 1.7);
		if (distance < size * 0.75) return 0.24;
		if (distance < size) return 0.55;
	}
	return 1 + 0.09 * blotches(direction.map((n) => n * 1.8));
};
