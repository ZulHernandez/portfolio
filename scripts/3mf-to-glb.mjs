#!/usr/bin/env node
// Convierte un modelo de 3D Builder (.3mf) a .glb para CoModelViewer:
//
//   npm run model -- src/assets/3d/GLUE.3mf
//
// Escribe el .glb junto al original. Aplica las transformaciones de cada pieza,
// centra el modelo, pasa de Z arriba a Y arriba y junta las piezas del mismo
// color en una sola malla (menos llamadas de dibujo). Cada material se llama
// como su color en 3D Builder (p. ej. "FAFBEF"); con esos nombres se cambian
// los colores en worksAssets.ts sin volver a convertir el modelo.
//
// También pinta una textura chica en grises (ver bakeTexture.mjs) que el visor
// multiplica por el color de cada pieza. No hay que preparar nada en 3D Builder.
// Si existe scripts/models/<nombre>.paint.mjs, ahí se dibujan detalles propios del
// modelo (p. ej. el chip de ACTIVA).
//
// Las partes que se mueven (atributo "partnumber" del .3mf, o `partOf` en el
// .paint.mjs) quedan cada una en su nodo, con ese nombre y su eje en `pivots`.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { JSDOM } from "jsdom";
import { bakeTexture } from "./bakeTexture.mjs";
import { strFromU8, unzipSync } from "three/examples/jsm/libs/fflate.module.js";

// Regla de estilo del sitio, no un límite técnico.
const MAX_TRIANGLES = 600;

const input = process.argv[2];
if (!input?.toLowerCase().endsWith(".3mf")) {
	console.error("Uso: npm run model -- ruta/al/modelo.3mf");
	process.exit(1);
}

const files = unzipSync(readFileSync(input));
const modelPath = Object.keys(files).find((name) => name.toLowerCase().endsWith("3dmodel.model"));
if (!modelPath) throw new Error("El .3mf no contiene 3D/3dmodel.model.");

const { DOMParser } = new JSDOM().window;
const xml = new DOMParser().parseFromString(strFromU8(files[modelPath]), "text/xml");
const all = (node, tag) => [...node.getElementsByTagNameNS("*", tag)];
const num = (node, attr) => Number(node.getAttribute(attr));

const colorGroups = new Map();
for (const group of all(xml, "colorgroup")) {
	colorGroups.set(group.getAttribute("id"), all(group, "color").map((c) => c.getAttribute("color")));
}
for (const group of all(xml, "basematerials")) {
	colorGroups.set(group.getAttribute("id"), all(group, "base").map((b) => b.getAttribute("displaycolor")));
}
const objects = new Map(all(xml, "object").map((o) => [o.getAttribute("id"), o]));

// Matrices 3MF: 12 números, vector fila (v' = v · M).
const IDENTITY = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
const parseMatrix = (text) => (text ? text.trim().split(/\s+/).map(Number) : IDENTITY);
const apply = (m, [x, y, z]) =>
	[0, 1, 2].map((i) => x * m[i] + y * m[3 + i] + z * m[6 + i] + m[9 + i]);

// { color, piece, part, corners } por triángulo; "piece" separa las piezas del modelo.
const triangles = [];
let pieceCount = 0;

const addObject = (id, matrices) => {
	const object = objects.get(id);
	if (!object) throw new Error(`Falta el objeto ${id} en el .3mf.`);

	for (const component of all(object, "component")) {
		addObject(component.getAttribute("objectid"), [
			parseMatrix(component.getAttribute("transform")),
			...matrices,
		]);
	}

	const vertices = all(object, "vertex").map((v) =>
		matrices.reduce((point, m) => apply(m, point), [num(v, "x"), num(v, "y"), num(v, "z")])
	);
	const piece = pieceCount++;
	for (const triangle of all(object, "triangle")) {
		const group = colorGroups.get(triangle.getAttribute("pid") ?? object.getAttribute("pid"));
		const index = Number(triangle.getAttribute("p1") ?? object.getAttribute("pindex") ?? 0);
		const color = (group?.[index] ?? "#CCCCCC").slice(1, 7).toUpperCase();
		const corners = ["v1", "v2", "v3"].map((attr) => vertices[num(triangle, attr)]);
		const keys = corners.map((corner) => corner.map((n) => n.toFixed(4)).join());
		if (new Set(keys).size < 3) continue; // triángulo sin área
		triangles.push({ color, piece, part: object.getAttribute("partnumber") ?? "", corners });
	}
};

for (const item of all(xml, "item")) {
	addObject(item.getAttribute("objectid"), [parseMatrix(item.getAttribute("transform"))]);
}

const triangleCount = triangles.length;
const points = triangles.flatMap((triangle) => triangle.corners);
if (!points.length) throw new Error("El .3mf no tiene mallas.");
const bounds = (list) =>
	[Math.min, Math.max].map((fn) =>
		[0, 1, 2].map((i) => list.reduce((acc, p) => fn(acc, p[i]), list[0][i]))
	);
const [low, high] = bounds(points);
const center = low.map((n, i) => (n + high[i]) / 2);
const scale = 2 / Math.max(...low.map((n, i) => high[i] - n));

for (const triangle of triangles) {
	triangle.corners = triangle.corners.map((corner) => {
		const [x, y, z] = corner.map((n, i) => Math.fround((n - center[i]) * scale));
		return [x, z, -y];
	});
}
const paintFile = new URL(`./models/${basename(input).slice(0, -4).toLowerCase()}.paint.mjs`, import.meta.url);
const custom = existsSync(paintFile) ? await import(paintFile.href) : {};
// La pintura recibe los puntos en milímetros, como en 3D Builder.
const toMillimeters = ([x, y, z]) => [x, -z, y].map((n, i) => n / scale + center[i]);
// Un modelo puede traer su propia imagen a color (`image`) y decir qué punto de
// ella le toca a cada vértice (`locate`); si no, la textura se hornea.
const wrapImage = () => {
	for (const triangle of triangles) {
		const corners = triangle.corners.map(toMillimeters);
		const center = [0, 1, 2].map((i) => (corners[0][i] + corners[1][i] + corners[2][i]) / 3);
		triangle.uvs = corners.map((corner) => custom.locate(corner, center));
	}
	const png = readFileSync(new URL(`./models/${custom.image}`, import.meta.url));
	return { png, size: `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}` };
};
const texture = custom.image ? wrapImage() : bakeTexture(triangles, {
	density: custom.density,
	smooth: custom.smooth,
	grain: custom.grain,
	sizes: custom.sizes,
	detail: custom.detail,
	paint: custom.paint && (({ color, point }) => custom.paint({ color, point: toMillimeters(point) })),
});

if (custom.partOf) {
	const pieces = Map.groupBy(triangles, ({ piece }) => piece);
	for (const [piece, list] of pieces) {
		const name = custom.partOf(piece, list) ?? "";
		for (const triangle of list) triangle.part = name;
	}
}
// Eje de cada parte, de las medidas del modelo a las del .glb; sin eje, el origen.
const pivotOf = (name) => {
	const pivot = custom.pivots?.[name];
	if (!pivot) return [0, 0, 0];
	const [x, y, z] = custom.place(pivot).map((n, i) => (n - center[i]) * scale);
	return [x, z, -y];
};

// Parte -> color -> { positions, uvs, indices, seen }; "" es lo que no se mueve.
const nodes = new Map([["", new Map()]]);
for (const { color, part: name, corners: placed, uvs } of triangles) {
	if (!nodes.has(name)) nodes.set(name, new Map());
	const parts = nodes.get(name);
	const pivot = pivotOf(name);
	const corners = placed.map((corner) => corner.map((n, i) => n - pivot[i]));
	if (!parts.has(color)) parts.set(color, { positions: [], uvs: [], indices: [], seen: new Map() });
	const part = parts.get(color);
	corners.forEach((corner, i) => {
		const key = [...corner, ...uvs[i]].join();
		if (!part.seen.has(key)) {
			part.seen.set(key, part.positions.length);
			part.positions.push(corner);
			part.uvs.push(uvs[i]);
		}
		part.indices.push(part.seen.get(key));
	});
}

const chunks = [];
let offset = 0;
const gltf = {
	asset: { version: "2.0", generator: "3mf-to-glb.mjs" },
	scene: 0,
	scenes: [{ nodes: [] }],
	nodes: [],
	meshes: [],
	materials: [],
	accessors: [],
	bufferViews: [],
	buffers: [],
	textures: [{ sampler: 0, source: 0 }],
	// Sin suavizado: los pixeles de la textura se ven como cuadritos.
	samplers: [{ magFilter: 9728, minFilter: 9728, wrapS: 33071, wrapT: 33071 }],
	images: [],
};
const addBytes = (bytes, target) => {
	const padding = Buffer.alloc((4 - (bytes.length % 4)) % 4);
	chunks.push(bytes, padding);
	offset += bytes.length + padding.length;
	return (
		gltf.bufferViews.push({
			buffer: 0,
			byteOffset: offset - bytes.length - padding.length,
			byteLength: bytes.length,
			target,
		}) - 1
	);
};
const addAccessor = (array, target, accessor) =>
	gltf.accessors.push({ bufferView: addBytes(Buffer.from(array.buffer), target), ...accessor }) - 1;
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

const materials = new Map();
const addMaterial = (color) => {
	if (!materials.has(color)) {
		const rgb = [0, 2, 4].map((i) => toLinear(parseInt(color.slice(i, i + 2), 16) / 255));
		gltf.materials.push({
			name: color,
			pbrMetallicRoughness: {
				baseColorFactor: [...rgb, 1],
				baseColorTexture: { index: 0 },
				metallicFactor: 0,
			},
		});
		materials.set(color, gltf.materials.length - 1);
	}
	return materials.get(color);
};
const addPrimitive = (color, { positions: placed, uvs, indices }) => {
	if (placed.length > 65535) throw new Error("Demasiados vértices para un modelo low-poly.");
	const [min, max] = bounds(placed);
	const position = addAccessor(new Float32Array(placed.flat()), 34962, {
		componentType: 5126,
		count: placed.length,
		type: "VEC3",
		min,
		max,
	});
	const uv = addAccessor(new Uint16Array(uvs.flat().map((n) => Math.round(n * 65535))), 34962, {
		componentType: 5123,
		normalized: true,
		count: uvs.length,
		type: "VEC2",
	});
	const index = addAccessor(new Uint16Array(indices), 34963, {
		componentType: 5123,
		count: indices.length,
		type: "SCALAR",
	});
	return {
		attributes: { POSITION: position, TEXCOORD_0: uv },
		indices: index,
		material: addMaterial(color),
	};
};
for (const [name, parts] of nodes) {
	if (!parts.size) continue;
	const primitives = [...parts].map(([color, part]) => addPrimitive(color, part));
	gltf.nodes.push({ mesh: gltf.meshes.push({ primitives }) - 1 });
	if (name) {
		// La malla va dentro del nodo que se mueve, junto con las copias que le agrega
		// el visor para el reflejo y la sombra.
		gltf.nodes.push({ name, translation: pivotOf(name), children: [gltf.nodes.length - 1] });
	}
	gltf.scenes[0].nodes.push(gltf.nodes.length - 1);
}

gltf.images.push({ bufferView: addBytes(texture.png), mimeType: "image/png" });
const bin = Buffer.concat(chunks);
gltf.buffers.push({ byteLength: bin.length });
const text = JSON.stringify(gltf);
const json = Buffer.from(text.padEnd(Math.ceil(text.length / 4) * 4, " "));
const header = (length, type) => {
	const buffer = Buffer.alloc(8);
	buffer.writeUInt32LE(length, 0);
	buffer.write(type, 4, "latin1");
	return buffer;
};
const body = Buffer.concat([header(json.length, "JSON"), json, header(bin.length, "BIN\0"), bin]);
const head = Buffer.alloc(12);
head.write("glTF", 0, "latin1");
head.writeUInt32LE(2, 4);
head.writeUInt32LE(body.length + 12, 8);

const output = input.replace(/\.3mf$/i, ".glb");
writeFileSync(output, Buffer.concat([head, body]));
console.log(
	`${output}: ${triangleCount} triángulos, ${body.length + 12} bytes, colores ${[...materials.keys()].join(", ")}${nodes.size > 1 ? `, partes ${[...nodes.keys()].filter(Boolean).join(", ")}` : ""}, textura ${custom.image ? texture.size : `${texture.size}x${texture.size}`}`
);
if (triangleCount > MAX_TRIANGLES) {
	console.warn(`Aviso: pasa de ${MAX_TRIANGLES} triángulos; simplifica el modelo para mantener el estilo PS1.`);
}
