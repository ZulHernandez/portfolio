// Medidas, colores y pintura del carrito de Galería. La malla es una textura con
// huecos sobre paneles planos, como las rejas de PS1: 0 es transparente.
// `npm run model` busca este archivo por el nombre del modelo.
//
// Milímetros: el frente ve hacia -X y la manija está en +X, Y = arriba, Z = ancho.

export const COLORS = {
	mesh: "#A4ABBE",
	chrome: "#9CA3B6",
	caster: "#D3D8E6",
	wheel: "#2A2C35",
	handle: "#E2534C",
};

// Canasta: se abre hacia arriba y más hacia atrás.
const FLOOR = 34;
const FRONT = { bottom: -40, top: -43, height: 64 };
const REAR = { bottom: 24, top: 48, height: 74 };
const mix = (a, b, t) => a + (b - a) * t;
const frontX = (y) => mix(FRONT.bottom, FRONT.top, (y - FLOOR) / (FRONT.height - FLOOR));
const rearX = (y) => mix(REAR.bottom, REAR.top, (y - FLOOR) / (REAR.height - FLOOR));
/** Medio ancho de la canasta a esa altura. */
export const halfWidth = (y) => 25 + (y - FLOOR) * 0.13;

/** Esquinas del lado +Z; el otro lado es su espejo. */
const corner = (x, y) => [x, y, halfWidth(y)];
export const BASKET = {
	frontBottom: corner(FRONT.bottom, FLOOR),
	rearBottom: corner(REAR.bottom, FLOOR),
	frontTop: corner(FRONT.top, FRONT.height),
	rearTop: corner(REAR.top, REAR.height),
};

/** De las medidas del modelo a 3D Builder, donde Z es hacia arriba. */
export const place = ([x, y, z]) => [x, -z, y];

export const density = 62;
export const sizes = [256];
export const smooth = [COLORS.mesh, COLORS.chrome].map((color) => color.slice(1));

const WIRE = 1.7;
// Distancia al alambre más cercano de `count` espacios repartidos en `length` mm.
const wire = (t, count, length) => (Math.abs(t * count - Math.round(t * count)) / count) * length < WIRE / 2;
// Cromo: tramos claros y oscuros a lo largo del alambre.
const shine = (along) => 0.9 + 0.3 * Math.sin(along * 0.2);

/** Cuánto se aclara (> 1) u oscurece (< 1) el color en ese punto; 0 es un hueco. */
export const paint = ({ color, point: [x, side, y] }) => {
	const z = -side;
	if (color === COLORS.chrome.slice(1)) return shine(x + y + z);
	if (color !== COLORS.mesh.slice(1)) return 1;

	const width = halfWidth(y) * 2;
	if (y < FLOOR + 1) {
		const length = REAR.bottom - FRONT.bottom;
		if (wire((x - FRONT.bottom) / length, 5, length)) return shine(z);
		return wire(z / width + 0.5, 4, width) ? shine(x) : 0;
	}
	const [from, to] = [frontX(y), rearX(y)];
	if (Math.abs(Math.abs(z) - width / 2) < 0.9) {
		const across = (x - from) / (to - from);
		const height = mix(FRONT.height, REAR.height, (x - FRONT.top) / (REAR.top - FRONT.top)) - FLOOR;
		if (wire((y - FLOOR) / height, 4, height)) return shine(x);
		return wire(across, 5, to - from) ? shine(y * 1.5) * 0.85 : 0;
	}
	const height = (Math.abs(x - from) < Math.abs(x - to) ? FRONT : REAR).height - FLOOR;
	if (wire((y - FLOOR) / height, 4, height)) return shine(z);
	return wire(z / width + 0.5, 4, width) ? shine(y * 1.5) * 0.85 : 0;
};
