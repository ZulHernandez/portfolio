// Colores y pintura del gramófono de HUBBUB: la veta de la madera, los surcos y
// el brillo del disco, y el fondo oscuro de la bocina van en la textura.
// `npm run model` busca este archivo por el nombre del modelo.
//
// Milímetros: la bocina ve hacia -X, Y = arriba, y la manivela está en +Z.

export const COLORS = {
	wood: "#8C4A26",
	trim: "#A65F33",
	record: "#25232A",
	metal: "#B9BCC2",
	horn: "#D8902A",
	bell: "#F7B636",
	throat: "#7A3E0E",
	bracket: "#4A4440",
	soundbox: "#E6DCC8",
};

/** Bocina: dónde nace, cuánto sube y qué tan larga es. */
export const HORN = { x: 42, y: 73, rise: (22 * Math.PI) / 180, length: 112 };

/** Ejes del disco y de la manivela, y dónde nace la bocina. */
export const pivots = { record: [0, 43, 0], crank: [0, 26.5, 58], horn: [HORN.x, HORN.y, 0] };

/** De las medidas del modelo a 3D Builder, donde Z es hacia arriba. */
export const place = ([x, y, z]) => [x, -z, y];

export const density = 48;
export const grain = 0;
export const sizes = [256];

const random = (n) => {
	const value = Math.sin(n * 127.1) * 43758.5453;
	return value - Math.floor(value);
};

/** Cuánto se aclara (> 1) u oscurece (< 1) el color en ese punto del modelo. */
export const paint = ({ color, point: [x, side, y] }) => {
	const z = -side;
	const is = (name) => color === COLORS[name].slice(1);
	if (is("wood") || is("trim")) {
		// La veta corre a lo largo de cada tabla.
		const top = Math.abs(y - 43) < 0.1 || Math.abs(y - 16) < 0.1;
		return 0.84 + 0.26 * random(Math.floor((top ? z + 60 : y + 200) / 2));
	}
	if (is("record")) {
		const radius = Math.hypot(x, z);
		if (radius < 11) return 1.5;
		const sheen = Math.abs(Math.sin(Math.atan2(z, x) + 0.5)) < 0.22 ? 1.9 : 1;
		return sheen * (Math.floor(radius / 3) % 2 ? 1.2 : 0.9);
	}
	if (is("bell") || is("horn")) {
		// Bandas claras y oscuras alrededor de la bocina: el brillo del metal.
		const across = (x - HORN.x) * Math.sin(HORN.rise) + (y - HORN.y) * Math.cos(HORN.rise);
		const band = 0.96 + 0.16 * Math.cos(3 * Math.atan2(z, across) + 0.9);
		if (is("horn")) return band;
		const along = (HORN.x - x) * Math.cos(HORN.rise) + (y - HORN.y) * Math.sin(HORN.rise);
		return band * (0.72 + 0.34 * Math.min(1, Math.max(0, (along - 70) / 32)));
	}
	return 1;
};
