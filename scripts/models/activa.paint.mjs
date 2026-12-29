// Medidas, pose y pintura de la tarjeta de Activa. Las ranuras y los contactos
// del chip van en la textura: como geometría se rompen con el temblor de los
// vértices. `npm run model` busca este archivo por el nombre del modelo.
//
// Milímetros. Eje local: X = largo, Y = alto, Z = hacia el frente.

export const COLORS = { card: "#F07FAA", rim: "#FFE3EC", chip: "#C39C7E" };
export const HALF = { x: 43, y: 27, z: 1.7 }; // más gruesa que una real, para verse de canto
const CORNER = 5;
const CORNER_STEPS = 3;
const COLUMNS = 84; // pixeles de textura a lo largo
const RIB = 7; // pixeles por ranura
const PIXEL = (HALF.x * 2) / COLUMNS;
const CHIP_PIXELS = 13;
export const CHIP = { x: -29.5, y: 3.5, half: (CHIP_PIXELS * PIXEL) / 2, z: 0.8 };

// Mitad de arriba del contorno, de izquierda a derecha; la de abajo es su espejo.
// Los cortes intermedios evitan que la textura sin perspectiva doble las ranuras.
const SLICES = 7;
const corner = Array.from({ length: CORNER_STEPS + 1 }, (_, step) => {
	const angle = (step / CORNER_STEPS) * (Math.PI / 2);
	return [HALF.x - CORNER + Math.sin(angle) * CORNER, HALF.y - CORNER + Math.cos(angle) * CORNER];
});
const inner = Array.from({ length: SLICES - 1 }, (_, i) => [
	(HALF.x - CORNER) * (((i + 1) / SLICES) * 2 - 1),
	HALF.y,
]);
export const outline = [...corner.map(([x, y]) => [-x, y]).reverse(), ...inner, ...corner];

// Apoyada en una esquina: 0 es acostada a lo largo y 90 parada sobre el lado corto.
const LEAN = (30 * Math.PI) / 180;
// Voltea un poco el frente hacia la cámara inicial del visor.
const FACING = (-20 * Math.PI) / 180;
const [leanCos, leanSin] = [Math.cos(LEAN), Math.sin(LEAN)];
const [faceCos, faceSin] = [Math.cos(FACING), Math.sin(FACING)];
const floor = Math.min(...outline.map(([x, y]) => x * leanSin - y * leanCos));

/** De la tarjeta a 3D Builder, donde Z es hacia arriba y el frente ve a -Y. */
export const place = ([x, y, z]) => {
	const side = x * leanCos - y * leanSin;
	return [side * faceCos + z * faceSin, side * faceSin - z * faceCos, x * leanSin + y * leanCos - floor];
};
const unplace = ([px, py, pz]) => {
	const side = px * faceCos + py * faceSin;
	const up = pz + floor;
	return [side * leanCos + up * leanSin, up * leanCos - side * leanSin, px * faceSin - py * faceCos];
};

export const density = 48;
/** Colores lisos: sin grano, orillas gastadas ni sombra pintada. */
export const smooth = [COLORS.card, COLORS.rim].map((color) => color.slice(1));

// 13x13: "#" es la línea oscura entre contactos.
const CONTACTS = [
	"....#...#....",
	"....#...#....",
	"....#...#....",
	"....#...#....",
	"#####...#####",
	"....#...#....",
	"....#...#....",
	"....#...#....",
	"#####...#####",
	"....#...#....",
	"....#...#....",
	"....#...#....",
	"....#...#....",
];

/** Cuánto se aclara (> 1) u oscurece (< 1) el color en ese punto del modelo. */
export const paint = ({ color, point }) => {
	const [x, y, z] = unplace(point);
	if (color === COLORS.chip.slice(1)) {
		if (z < HALF.z + CHIP.z - 0.05) return 1;
		const column = Math.floor((x - CHIP.x + CHIP.half) / PIXEL);
		const row = Math.floor((CHIP.y + CHIP.half - y) / PIXEL);
		return CONTACTS[row]?.[column] === "#" ? 0.5 : 1;
	}
	if (color !== COLORS.card.slice(1)) return 1;
	const rib = Math.floor((x + HALF.x) / PIXEL) % RIB;
	return [0.86, 1.1, 1.03, 1, 1, 1, 0.97][rib] ?? 1;
};
