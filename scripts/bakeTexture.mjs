// Pinta la textura de un modelo low-poly: una sola imagen chica en grises con un
// recorte por cada cara plana. Cada pixel guarda cuánto se aclara u oscurece el
// color de la pieza: orillas gastadas más claras, sombra en los rincones y grano.
// El valor 200 deja el color igual (ver TEXTURE_NEUTRAL en src/utils/ps1Scene.ts).

import { crc32, deflateSync } from "node:zlib";

const NEUTRAL = 200;
const DENSITY = 32; // pixeles de textura por unidad (el modelo mide 2), si no se pide otra
const SIZES = [64, 128];
const RAYS = 32;
const REACH = 0.45; // qué tan lejos busca piezas que tapen la luz
const CORNER_SHADOW = 0.45;
const EDGE_LIGHT = 0.26;
const GRAIN = 0.045;
const LEVELS = 16;
const INSET = 0.1; // en pixeles: que las orillas no lean el recorte de al lado

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
	a[1] * b[2] - a[2] * b[1],
	a[2] * b[0] - a[0] * b[2],
	a[0] * b[1] - a[1] * b[0],
];
const along = (p, d, n) => [p[0] + d[0] * n, p[1] + d[1] * n, p[2] + d[2] * n];
const unit = (a) => along([0, 0, 0], a, 1 / (Math.hypot(...a) || 1));
const pointKey = (p) => p.map((n) => n.toFixed(4)).join();

// Ruido fijo: convertir dos veces el mismo modelo da el mismo archivo.
const noise = (x, y) => {
	let n = Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263);
	n = Math.imul(n ^ (n >>> 13), 1274126177);
	return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
};

// Junta los triángulos vecinos que están en el mismo plano y son de la misma pieza.
const findFaces = (triangles) => {
	const byEdge = new Map();
	for (const triangle of triangles) {
		const [a, b, c] = triangle.corners;
		triangle.normal = unit(cross(sub(b, a), sub(c, a)));
		triangle.edges = [[a, b], [b, c], [c, a]].map(([from, to]) => {
			const key = `${triangle.piece}|${[pointKey(from), pointKey(to)].sort().join("|")}`;
			if (!byEdge.has(key)) byEdge.set(key, []);
			byEdge.get(key).push(triangle);
			return { from, to, key };
		});
	}
	const faces = [];
	const taken = new Set();
	for (const first of triangles) {
		if (taken.has(first)) continue;
		taken.add(first);
		const face = { normal: first.normal, triangles: [first], edges: [] };
		for (const triangle of face.triangles) {
			for (const edge of triangle.edges) {
				const others = byEdge.get(edge.key).filter((other) => other !== triangle);
				const flat = others.find((other) => dot(other.normal, first.normal) > 0.999);
				if (!flat) {
					// Solo se gastan las orillas marcadas, no las divisiones de una curva
					// ni las que apoyan en el piso.
					const worn = others.some(
						(other) => dot(other.normal, first.normal) < 0.6 && other.normal[1] > -0.5
					);
					face.edges.push({ ...edge, worn: worn && first.normal[1] > -0.5 });
				} else if (!taken.has(flat)) {
					taken.add(flat);
					face.triangles.push(flat);
				}
			}
		}
		faces.push(face);
	}
	return faces;
};

// Ejes de la cara alineados con su orilla más larga, para que los bloques queden rectos.
const layOut = (face, density) => {
	const corners = face.triangles.flatMap((triangle) => triangle.corners);
	const longest = face.edges.reduce(
		(best, edge) => {
			const size = Math.hypot(...sub(edge.to, edge.from));
			return size > best.size ? { size, edge } : best;
		},
		{ size: 0, edge: face.triangles[0].edges[0] }
	).edge;
	const right = unit(sub(longest.to, longest.from));
	const up = cross(face.normal, right);
	const range = (axis) => {
		const values = corners.map((corner) => dot(corner, axis));
		const start = Math.min(...values);
		return { axis, start, length: Math.max(...values) - start };
	};
	const [u, v] = [range(right), range(up)];
	const depth = dot(corners[0], face.normal);
	return Object.assign(face, {
		u,
		v,
		depth,
		width: Math.max(1, Math.round(u.length * density)),
		height: Math.max(1, Math.round(v.length * density)),
	});
};

// Acomoda los recortes por renglones, con un pixel de separación.
const pack = (faces, size) => {
	let x = 0;
	let y = 0;
	let row = 0;
	for (const face of [...faces].sort((a, b) => b.height - a.height)) {
		if (x + face.width + 1 > size) {
			x = 0;
			y += row;
			row = 0;
		}
		if (face.width + 1 > size || y + face.height + 1 > size) return false;
		Object.assign(face, { x, y });
		x += face.width + 1;
		row = Math.max(row, face.height + 1);
	}
	return true;
};

const hits = (origin, ray, { corners: [a, b, c] }) => {
	const ab = sub(b, a);
	const ac = sub(c, a);
	const p = cross(ray, ac);
	const det = dot(ab, p);
	if (Math.abs(det) < 1e-9) return false;
	const t = sub(origin, a);
	const u = dot(t, p) / det;
	if (u < 0 || u > 1) return false;
	const q = cross(t, ab);
	const v = dot(ray, q) / det;
	if (v < 0 || u + v > 1) return false;
	const distance = dot(ac, q) / det;
	return distance > 0 && distance < REACH;
};

const edgeDistance = (point, { from, to }) => {
	const line = sub(to, from);
	const t = Math.min(1, Math.max(0, dot(sub(point, from), line) / dot(line, line)));
	return Math.hypot(...sub(point, along(from, line, t)));
};

// `channels`: 1 en grises, 3 a color.
const encodePng = (pixels, size, channels) => {
	const chunk = (type, data) => {
		const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
		const out = Buffer.alloc(body.length + 8);
		out.writeUInt32BE(data.length, 0);
		body.copy(out, 4);
		out.writeUInt32BE(crc32(body), body.length + 4);
		return out;
	};
	const header = Buffer.alloc(13);
	header.writeUInt32BE(size, 0);
	header.writeUInt32BE(size, 4);
	header[8] = 8; // 8 bits por canal
	header[9] = channels === 3 ? 2 : 0;
	const row = size * channels;
	const rows = Buffer.alloc((row + 1) * size);
	for (let y = 0; y < size; y++) pixels.copy(rows, y * (row + 1) + 1, y * row, (y + 1) * row);
	return Buffer.concat([
		Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
		chunk("IHDR", header),
		chunk("IDAT", deflateSync(rows, { level: 9 })),
		chunk("IEND", Buffer.alloc(0)),
	]);
};

/**
 * Agrega `uvs` a cada triángulo ({ color, piece, corners }, Y arriba) y devuelve la
 * imagen. `paint({ color, point })` permite dibujar detalles propios del modelo
 * (0 es un hueco transparente si el modelo usa `cutout` en worksAssets.ts), y
 * los colores en `smooth` quedan lisos: sin grano, orillas gastadas ni sombra.
 * `grain` cambia el grano de todo el modelo y `sizes`, los tamaños permitidos.
 * Si `paint` devuelve [r, g, b] (de 0 a 1), ese punto va a color, sin sombra ni
 * grano: es para imágenes, como lo que se ve en una pantalla, sobre piezas blancas.
 * `detail` ({ color: veces }) da más pixeles a las piezas de ese color.
 */
export const bakeTexture = (triangles, { density = DENSITY, smooth = [], grain = GRAIN, sizes = SIZES, detail = {}, paint } = {}) => {
	const faces = findFaces(triangles);
	let size;
	for (;;) {
		faces.forEach((face) => layOut(face, density * (detail[face.triangles[0].color] ?? 1)));
		size = sizes.find((option) => pack(faces, option));
		if (size) break;
		density *= 0.9;
		if (density < 4) throw new Error("El modelo tiene demasiadas caras para la textura.");
	}

	const floor = Math.min(...triangles.flatMap(({ corners }) => corners.map((corner) => corner[1])));
	const pixels = Buffer.alloc(size * size * 3, NEUTRAL);
	let channels = 1;
	for (const face of faces) {
		const { color } = face.triangles[0];
		const plain = smooth.includes(color);
		const side = unit(cross(face.normal, Math.abs(face.normal[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
		const other = cross(face.normal, side);
		const rays = Array.from({ length: RAYS }, (_, i) => {
			const radius = Math.sqrt((i + 0.5) / RAYS);
			const angle = i * 2.399963;
			const flat = along([0, 0, 0], side, radius * Math.cos(angle));
			return along(
				along(flat, other, radius * Math.sin(angle)),
				face.normal,
				Math.sqrt(1 - radius * radius)
			);
		});
		// El pixel extra repite la orilla: evita que se cuele el recorte de al lado.
		for (let j = 0; j <= face.height; j++) {
			for (let i = 0; i <= face.width; i++) {
				const s = (Math.min(i, face.width - 1) + 0.5) / face.width;
				const t = (Math.min(j, face.height - 1) + 0.5) / face.height;
				let point = along([0, 0, 0], face.normal, face.depth);
				point = along(point, face.u.axis, face.u.start + s * face.u.length);
				point = along(point, face.v.axis, face.v.start + t * face.v.length);

				const origin = along(point, face.normal, 0.008);
				let blocked = 0;
				for (const ray of rays) {
					if (triangles.some((triangle) => hits(origin, ray, triangle))) blocked += 1;
					// El piso es claro: tapa menos que otra pieza.
					else if (ray[1] < 0 && (floor - origin[1]) / ray[1] < REACH) blocked += 0.25;
				}
				const worn = face.edges.some(
					(edge) => edge.worn && edgeDistance(point, edge) * density < 0.95
				);
				const x = face.x + i;
				const y = face.y + j;
				let value = 1;
				if (!plain) {
					value += (noise(x, y) - 0.5) * 2 * grain - (blocked / RAYS) * CORNER_SHADOW;
					if (worn) value += EDGE_LIGHT;
				}
				const painted = paint ? paint({ color, point }) : 1;
				if (Array.isArray(painted)) channels = 3;
				for (let c = 0; c < 3; c++) {
					const tone = Array.isArray(painted) ? painted[c] : (value * painted * NEUTRAL) / 255;
					const level = Math.round(tone * (LEVELS - 1)) / (LEVELS - 1);
					pixels[(y * size + x) * 3 + c] = Math.min(255, Math.max(0, Math.round(level * 255)));
				}
			}
		}
		for (const triangle of face.triangles) {
			const locate = (corner, { axis, start, length }, from, pixels) =>
				(from + INSET + ((dot(corner, axis) - start) / length) * (pixels - 2 * INSET)) / size;
			triangle.uvs = triangle.corners.map((corner) => [
				locate(corner, face.u, face.x, face.width),
				locate(corner, face.v, face.y, face.height),
			]);
		}
	}
	const data = channels === 3 ? pixels : Buffer.from(pixels.filter((_, i) => i % 3 === 0));
	return { png: encodePng(data, size, channels), size };
};
