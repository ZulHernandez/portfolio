// Colores y pintura de Topito, el topo que escribe: ojos, patilla clara de la
// panza y veta del lápiz van en la textura.
// `npm run model` busca este archivo por el nombre del modelo.
//
// Milímetros: el topo ve hacia -X, Y = arriba y Z = de un ojo al otro.

export const COLORS = {
	fur: "#6B5568",
	snout: "#F2B8A8",
	nose: "#E0476E",
	frame: "#22202A",
	lens: "#FFFFFF",
	paw: "#F2A892",
	pencil: "#FFB400",
	wood: "#F3D9AE",
	tip: "#2C2A33",
};

/** Lentes: centro de cada cristal y su radio. */
export const GLASSES = { x: -22, y: 89, z: 10.6, radius: 9 };

/** De las medidas del modelo a 3D Builder, donde Z es hacia arriba. */
export const place = ([x, y, z]) => [x, -z, y];

export const density = 48;
export const grain = 0.03;
export const sizes = [256];

/** Cuánto se aclara (> 1) u oscurece (< 1) el color en ese punto del modelo. */
export const paint = ({ color, point: [x, side, y] }) => {
	const z = -side;
	const is = (name) => color === COLORS[name].slice(1);
	if (is("lens")) {
		// Pupila mirando hacia el lápiz.
		return Math.hypot(Math.abs(z) - GLASSES.z + 1.5, y - GLASSES.y + 2) < 3.8 ? 0.12 : 1;
	}
	if (is("fur")) {
		// Panza más clara al frente y pelo en franjas suaves.
		const belly = x < -8 && Math.hypot(z / 17, (y - 32) / 24) < 1 ? 1.35 : 1;
		return belly * (0.95 + 0.07 * Math.sin(y * 1.1 + Math.abs(z) * 0.4));
	}
	return 1;
};
