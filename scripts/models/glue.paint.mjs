// Bloques de GLUE que se mueven aparte. El modelo viene de 3D Builder, no de un
// script: cada bloque se reconoce por su lugar en el .3mf y no se le cambia nada.
//
// Milímetros de 3D Builder: Z = arriba.

const BLOCKS = {
	pink: { pieces: [10, 12], pivot: [-20, 20, 0] },
	cube: { pieces: [20, 22], pivot: [0, 0, 0] },
	round: { pieces: [6], pivot: [-40, 0, 0] },
	ring: { pieces: [8], pivot: [0, 39.65, 3.8] },
};

export const place = (point) => point;
export const partOf = (piece) =>
	Object.keys(BLOCKS).find((name) => BLOCKS[name].pieces.includes(piece));
export const pivots = Object.fromEntries(
	Object.entries(BLOCKS).map(([name, { pivot }]) => [name, pivot])
);
