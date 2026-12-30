// Colores del monitor de Arte y automatización y la imagen de su pantalla: una
// paleta de pintura low-poly con su pincel, sobre un fondo neutro.
// `npm run model` busca este archivo por el nombre del modelo.
//
// Milímetros: la pantalla ve hacia -X, Y = arriba y Z = a lo ancho (derecha de quien mira).

export const COLORS = {
	shell: "#DCD3BC",
	back: "#C9BFA6",
	button: "#CFC5AC",
	light: "#7BE04B",
	screen: "#FFFFFF",
	mouse: "#E2D9C3",
	click: "#D2C8B0",
	cable: "#8C8576",
};

/** Pantalla: medio ancho y alturas de abajo y arriba. */
export const SCREEN = { half: 40, y: [32, 92] };

export const BUTTONS = [
	{ z: 8, half: 2.2, tall: 0.8, color: "button" },
	{ z: 13.5, half: 2.2, tall: 0.8, color: "button" },
	{ z: 19, half: 2.2, tall: 0.8, color: "button" },
	{ z: 24.5, half: 2.2, tall: 0.8, color: "button" },
	{ z: 29, half: 0.7, tall: 0.7, color: "light" },
	{ z: 34.5, half: 2.6, tall: 1.8, color: "button" },
];

/** Mouse: centro a lo ancho y dónde terminan sus dos botones. */
export const MOUSE = { z: 31, split: -68 };

/** Los botones se aplastan contra el piso. */
export const pivots = { click: [0, 0, 0], mouse: [0, 0, 0] };

/** De las medidas del modelo a 3D Builder, donde Z es hacia arriba. */
export const place = ([x, y, z]) => [x, -z, y];

export const density = 48;
export const detail = { FFFFFF: 2.3, D2C8B0: 1.6 };
export const grain = 0.03;
export const sizes = [256];

// ---- Imagen de la pantalla ----
// Se dibuja en pixeles de 128 x 96, con el origen arriba a la izquierda.
const WIDTH = 128;
const HEIGHT = 96;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const shade = (color, by) => color.map((n) => Math.min(1, Math.max(0, n * by)));

// Contorno de pocos lados, para que la paleta se vea facetada.
const polygon = (sides, cx, cy, rx, ry, turn = 0) =>
	Array.from({ length: sides }, (_, i) => {
		const angle = (i / sides) * Math.PI * 2 + turn;
		return [cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry];
	});
const inside = (points, x, y) => {
	let result = false;
	for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
		const [[x0, y0], [x1, y1]] = [points[i], points[j]];
		if (y0 > y !== y1 > y && x < ((x1 - x0) * (y - y0)) / (y1 - y0) + x0) result = !result;
	}
	return result;
};

// Silueta de paleta: ovalada, con la muesca abajo a la derecha.
const BOARD = [
	[36, 46], [40, 31], [51, 20], [66, 15], [81, 17], [93, 25], [99, 37],
	[98, 48], [91, 55], [81, 57], [77, 62], [80, 70], [77, 78], [67, 81],
	[53, 77], [42, 67],
];
const HOLE = polygon(8, 66, 67, 6, 5, 0.4);
const PAINTS = [
	["#ff2f2f", 49, 56],
	["#ff8a1c", 48, 41],
	["#ffe03a", 58, 29],
	["#3ed13e", 73, 26],
	["#2f8dff", 91, 38],
	["#a044f0", 83, 50],
].map(([color, x, y]) => ({ color: rgb(color), x, y, shape: polygon(7, x, y, 6.6, 5.8, x) }));

const WOOD = rgb("#d98a45");
const BACKDROP = [0.27, 0.27, 0.27];

// Pincel en diagonal: `along` va del mango a la punta.
const brush = (x, y) => {
	const [fx, fy, tx, ty] = [102, 14, 70, 53];
	const length = Math.hypot(tx - fx, ty - fy);
	const [ux, uy] = [(tx - fx) / length, (ty - fy) / length];
	const along = (x - fx) * ux + (y - fy) * uy;
	const across = (x - fx) * -uy + (y - fy) * ux;
	if (along < 0 || along > length) return null;
	const t = along / length;
	const width = t < 0.62 ? 1.5 + t * 2.4 : t < 0.76 ? 3 : 3.9 * Math.min(1, (1 - t) / 0.16);
	if (Math.abs(across) > width) return null;
	const color = t < 0.62 ? rgb("#e5383b") : t < 0.76 ? rgb("#d5dae2") : rgb("#4a2c1a");
	return shade(color, across > width * 0.2 ? 1.25 : 0.8);
};

const ZOOM = 1.15;

const picture = (px, py) => {
	const [x, y] = [(px - 64) / ZOOM + 69, (py - 48) / ZOOM + 49.3];

	const stick = brush(x, y);
	if (stick) return stick;
	const inBoard = inside(BOARD, x, y) && !inside(HOLE, x, y);
	if (inBoard) {
		const paint = PAINTS.find(({ shape }) => inside(shape, x, y));
		if (paint) {
			const [dx, dy] = [x - paint.x, y - paint.y];
			if (Math.hypot(dx + 2, dy + 2.4) < 1.5) return [1, 1, 1];
			return shade(paint.color, dy + dx * 0.4 > 2 ? 0.72 : 1);
		}
		// Facetas: cada rebanada desde el centro recibe distinta luz.
		const slice = Math.floor(((Math.atan2(y - 47, x - 67) + Math.PI) / (Math.PI * 2)) * 12);
		return shade(WOOD, [1.18, 1.26, 1.32, 1.28, 1.18, 1.05, 0.95, 0.86, 0.8, 0.84, 0.94, 1.06][slice % 12]);
	}
	// Canto de la paleta, que le da grosor.
	const solid = (dx, dy) => inside(BOARD, x - dx, y - dy) && !inside(HOLE, x - dx, y - dy);
	if (solid(1.5, 4) || solid(0.7, 2)) return shade(WOOD, 0.5);

	return BACKDROP;
};

/** Cuánto se aclara (> 1) u oscurece (< 1) el color, o el color de la pantalla. */
export const paint = ({ color, point: [x, side, y] }) => {
	const z = -side;
	const is = (name) => color === COLORS[name].slice(1);
	if (is("screen")) {
		const u = ((z + SCREEN.half) / (SCREEN.half * 2)) * WIDTH;
		const v = ((SCREEN.y[1] - y) / (SCREEN.y[1] - SCREEN.y[0])) * HEIGHT;
		// Orilla negra del tubo.
		if (u < 2.5 || v < 2.5 || u > WIDTH - 2.5 || v > HEIGHT - 2.5) return [0.04, 0.04, 0.08];
		return picture(u, v);
	}
	if (is("light")) return 1.25;
	// Ranuras que separan los botones del mouse.
	if (is("click")) return Math.abs(z - MOUSE.z) < 0.7 || x < MOUSE.split + 1.2 ? 0.45 : 1;
	if (is("back")) {
		// Rejillas de ventilación arriba y atrás.
		const top = y > 84 && x < 34 && x > -4 && Math.abs(z) < 30;
		const rear = x > 46 && Math.abs(z) < 20 && y > 40 && y < 72;
		if (top) return Math.abs(x) % 6 < 2.6 ? 0.45 : 1;
		if (rear) return y % 6 < 2.6 ? 0.45 : 1;
	}
	return 1;
};
