// Colores, mango y pintura del conector de MoviLidad. Los orificios del cuerpo y
// las ranuras de la punta van en la textura; lo demás es volumen.
// `npm run model` busca este archivo por el nombre del modelo.
//
// Milímetros, visto de lado: X = de la boquilla al mango, Y = arriba, Z = ancho.

export const COLORS = {
	body: "#DFE2E8",
	barrel: "#33363F",
	frame: "#464A55",
	lever: "#24262C",
	inside: "#14151A",
	pin: "#4A4D56",
	contact: "#D9962F",
	grip: "#33404B",
	screw: "#C9CDD4",
};

// Eje del mango: baja desde el cuerpo y termina en la punta que toca el piso.
const SLOPE = (42 * Math.PI) / 180;
export const HANDLE = { x: 110, y: -46.9, angle: SLOPE };
export const GRIP = { collar: 6, length: 21 };

/** Eje de la palanca, a media altura del cuerpo y sobre el piso del modelo. */
export const pivots = {
	get lever() {
		return [30, 22 - floor, 0];
	},
};

/** De la vista de lado a 3D Builder, donde Z es hacia arriba. */
export const place = ([x, y, z]) => [x, -z, y];

export const density = 44;
export const grain = 0; // plástico liso
export const sizes = [256]; // tiene muchas caras chicas

const HOLES = [
	{ x: 37, y: 13, radius: 2.6 },
	{ x: 71, y: -3, radius: 1.7 },
];

/** Cuánto se aclara (> 1) u oscurece (< 1) el color en ese punto del modelo. */
export const paint = ({ color, point: [x, side, z] }) => {
	// El piso del .3mf es la punta del mango: se regresa a la altura del modelo.
	const y = z + floor;
	if (color === COLORS.body.slice(1)) {
		return HOLES.some((hole) => Math.hypot(x - hole.x, y - hole.y) < hole.radius && Math.abs(side) > 6)
			? 0.2
			: 1;
	}
	if (color === COLORS.grip.slice(1)) {
		const along = (x - HANDLE.x) * Math.cos(SLOPE) - (y - HANDLE.y) * Math.sin(SLOPE);
		if (along > GRIP.collar + 0.5 && along < GRIP.length - 0.5) {
			return Math.floor((along - GRIP.collar) / 2.5) % 2 ? 0.5 : 1.15;
		}
	}
	return 1;
};

/** Altura del punto más bajo, antes de apoyarlo en el piso. */
const TIP = 12.5;
const lowest = TIP * Math.cos(Math.PI / 10); // el óvalo apoya un lado, no una punta
export const floor = HANDLE.y - GRIP.length * Math.sin(SLOPE) - lowest * Math.cos(SLOPE);
export const TIP_RADIUS = TIP;
