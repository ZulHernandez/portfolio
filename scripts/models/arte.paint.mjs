// Colores del monitor de Arte y automatización y la imagen de su pantalla: una
// paleta de pintura low-poly con su pincel, como en la portada de un juego de los 90.
// `npm run model` busca este archivo por el nombre del modelo.
//
// Milímetros: la pantalla ve hacia -X, Y = arriba y Z = a lo ancho (derecha de quien mira).

export const COLORS = {
	shell: "#DCD3BC",
	back: "#C9BFA6",
	button: "#CFC5AC",
	light: "#7BE04B",
	screen: "#FFFFFF",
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

/** De las medidas del modelo a 3D Builder, donde Z es hacia arriba. */
export const place = ([x, y, z]) => [x, -z, y];

export const density = 48;
export const detail = { FFFFFF: 2.3 };
export const grain = 0.03;
export const sizes = [256];

// ---- Imagen de la pantalla ----
// Se dibuja en pixeles de 128 x 96, con el origen arriba a la izquierda.
const WIDTH = 128;
const HEIGHT = 96;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const shade = (color, by) => color.map((n) => Math.min(1, Math.max(0, n * by)));

const LETTERS = {
	A: ["0110", "1001", "1111", "1001", "1001"],
	E: ["1111", "1000", "1110", "1000", "1111"],
	P: ["1110", "1001", "1110", "1000", "1000"],
	R: ["1110", "1001", "1110", "1010", "1001"],
	S: ["0111", "1000", "0110", "0001", "1110"],
	T: ["1111", "0110", "0110", "0110", "0110"],
};
// Letra encendida en ese pixel: índice de la letra o -1.
const letterAt = (text, x, y, size) => {
	const [column, row] = [Math.floor(x / size), Math.floor(y / size)];
	const index = Math.floor(column / 5);
	if (x < 0 || y < 0 || row > 4 || index >= text.length || column % 5 > 3) return -1;
	return LETTERS[text[index]][row][column % 5] === "1" ? index : -1;
};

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
	["#2f8dff", 86, 34],
	["#a044f0", 85, 47],
].map(([color, x, y]) => ({ color: rgb(color), x, y, shape: polygon(7, x, y, 6.6, 5.8, x) }));

const WOOD = rgb("#d98a45");
const START = ["#ffcf3a", "#3f8bff", "#ff6fb5", "#52d04e", "#ff7a2e"].map(rgb);

// Pincel en diagonal: `along` va del mango a la punta.
const brush = (x, y) => {
	const [fx, fy, tx, ty] = [113, 16, 70, 53];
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

// «PRESS START» abajo a la izquierda, cada letra de un color.
const pressStart = (x, y) => {
	const top = letterAt("PRESS", x - 7, y - 68, 2);
	if (top >= 0) return START[top];
	const bottom = letterAt("START", x - 7, y - 80, 2);
	return bottom >= 0 ? START[(bottom + 3) % START.length] : null;
};

const ZOOM = 1.22;

const picture = (px, py) => {
	const letter = pressStart(px, py);
	if (letter) return letter;
	// Sombra que separa las letras del fondo.
	if (pressStart(px - 1, py - 1) || pressStart(px + 1, py)) return [0.05, 0.03, 0.2];
	const [x, y] = [(px - 73) / ZOOM + 71, (py - 46) / ZOOM + 46];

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

	// Fondo azul en mosaico, con la palabra ARTE repetida.
	const [tx, ty] = [px % 32, py % 24];
	const glow = 1 - Math.hypot((tx - 16) / 22, (ty - 12) / 17);
	if (letterAt("ARTE", tx - 4, ty - 7, 1.25) >= 0) return shade(rgb("#2f7bff"), 0.75 + glow * 0.45);
	return shade(rgb("#2a1ed0"), 0.35 + Math.max(0, glow) * 0.75);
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
	if (is("back")) {
		// Rejillas de ventilación arriba y atrás.
		const top = y > 84 && x < 34 && x > -4 && Math.abs(z) < 30;
		const rear = x > 46 && Math.abs(z) < 20 && y > 40 && y < 72;
		if (top) return Math.abs(x) % 6 < 2.6 ? 0.45 : 1;
		if (rear) return y % 6 < 2.6 ? 0.45 : 1;
	}
	return 1;
};
