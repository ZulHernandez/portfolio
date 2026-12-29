// Colores, postura y pintura de los lentes de Gook.
// `npm run model` busca este archivo por el nombre del modelo.
//
// Milímetros, con los lentes derechos: el frente ve hacia -X, las patillas van
// hacia +X, Y = arriba y Z = de un cristal al otro.

export const COLORS = {
	frame: "#3B3E44",
	tip: "#2C3A33",
	lens: "#97D04F",
	pad: "#F2FFF2",
};

// Se apoyan en las puntas de las patillas, con el frente levantado.
const PITCH = (22 * Math.PI) / 180;
const [cos, sin] = [Math.cos(PITCH), Math.sin(PITCH)];

/** De las medidas del modelo a 3D Builder, donde Z es hacia arriba. */
export const place = ([x, y, z]) => [x * cos + y * sin, -z, y * cos - x * sin];

export const density = 48;
export const sizes = [128, 256];
export const smooth = Object.values(COLORS).map((color) => color.slice(1));

/** Metal: tramos claros y oscuros a lo largo del armazón. */
export const paint = ({ color, point: [x, side, z] }) =>
	color === COLORS.frame.slice(1) ? 1 + 0.27 * Math.sin((x + side + z) * 0.17) : 1;
