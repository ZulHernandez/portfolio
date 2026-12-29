// Colores y pintura de la máquina de escribir de Topito Writer: letras de las
// teclas, tipos de la canasta y texto de la hoja van en la textura.
// `npm run model` busca este archivo por el nombre del modelo.
//
// Milímetros: el teclado ve hacia -X, Y = arriba y Z = a lo ancho.

export const COLORS = {
	body: "#3B3944",
	deck: "#24222B",
	key: "#F4E8CC",
	metal: "#B9BCC4",
	platen: "#2E2C36",
	paper: "#FFFAEC",
	ribbon: "#C23B3B",
	brass: "#D9A441",
};

/** Teclas: tres hileras escalonadas; `y` es la cara de arriba. */
export const KEYS = [
	{ x: -36, y: 22, count: 6 },
	{ x: -26, y: 27, count: 7 },
	{ x: -16, y: 32, count: 6 },
].flatMap(({ x, y, count }) =>
	Array.from({ length: count }, (_, i) => ({ x, y, z: (i - (count - 1) / 2) * 11 }))
);

/** Canasta de tipos: centro del abanico. */
export const BASKET = { y: 33, radius: 21 };

/** Hoja vista de lado: [x, y] de donde sale del rodillo a la orilla de arriba. */
export const SHEET = [
	[24, 70],
	[23, 80],
	[30, 110],
];

/** De las medidas del modelo a 3D Builder, donde Z es hacia arriba. */
export const place = ([x, y, z]) => [x, -z, y];

export const density = 64;
export const grain = 0.04;
export const sizes = [256];

/** Cuánto se aclara (> 1) u oscurece (< 1) el color en ese punto del modelo. */
export const paint = ({ color, point: [x, side, y] }) => {
	const z = -side;
	const is = (name) => color === COLORS[name].slice(1);
	if (is("key")) {
		// Una marca oscura al centro de cada tecla, como su letra.
		const near = KEYS.findIndex((key) => Math.hypot(key.x - x, key.z - z) < 5);
		if (near < 0 || y < KEYS[near].y - 0.2) return 0.8;
		const [dx, dz] = [x - KEYS[near].x, z - KEYS[near].z];
		if (Math.abs(dx) > 2 || Math.abs(dz) > 1.6) return 1;
		return [Math.abs(dz) > 0.6, Math.abs(dx) < 0.8, dz < 0 || dx < -1][near % 3] ? 0.3 : 1;
	}
	if (is("metal") && x < -4 && y > BASKET.y && Math.abs(z) < BASKET.radius) {
		// Tipos en abanico.
		const turn = Math.atan2(z, y - BASKET.y);
		return Math.sin(turn * 22) > 0.1 ? 0.35 : 0.95;
	}
	if (is("paper")) {
		// Renglones ya escritos, solo al frente; el último va a medias.
		const [, [x0, y0], [x1, y1]] = SHEET;
		const front = x < x0 + ((y - y0) / (y1 - y0)) * (x1 - x0) + 0.4;
		if (!front || Math.abs(z) > 24 || y < 82 || y > 106) return 1.2;
		const row = Math.floor((106 - y) / 4.8);
		const inRow = (106 - y) % 4.8 < 2;
		const word = Math.sin(z * 0.9 + row * 2.3) > -0.72;
		return inRow && word && (row < 4 || z < 2) ? 0.35 : 1.2;
	}
	return 1;
};
