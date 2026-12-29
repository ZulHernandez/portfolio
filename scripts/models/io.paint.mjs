// Textura de Ío, la luna volcánica de Júpiter: io.texture.png sale de una foto
// de un hemisferio. `npm run model` busca este archivo por el nombre del modelo.
//
// Milímetros: el frente ve hacia -X, Y = arriba. El centro de la luna es el origen.

export const COLOR = "#FFFFFF";
export const RADIUS = 50;

/** De las medidas del modelo a 3D Builder, donde Z es hacia arriba. */
export const place = ([x, y, z]) => [x, -z, y];

export const image = "io.texture.png";

// A la izquierda va la foto (frente) y a la derecha, la misma girada (atrás), con la
// orilla fundida a la del frente para que no se note la unión. La distancia al centro
// de cada una equivale al ángulo, así las orillas no se barren al girar.
const EDGE = 0.455; // deja fuera la orilla negra de la foto
export const locate = ([x, side, y], center) => {
	const front = center[0] < 0;
	const angle = Math.acos(Math.min(1, Math.max(-1, (front ? -x : x) / RADIUS)));
	const reach = (angle / (Math.PI / 2)) * EDGE;
	const length = Math.hypot(side, y) || 1;
	const u = 0.5 - (side / length) * reach;
	return [(front ? u : u + 1) / 2, 0.5 - (y / length) * reach];
};
