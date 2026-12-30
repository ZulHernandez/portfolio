import { writeFileSync } from "node:fs";
import { strToU8, zipSync } from "three/examples/jsm/libs/fflate.module.js";

/**
 * Guarda piezas { vertices, triangles: [{ color, corners }] } como un .3mf que
 * abre 3D Builder. Milímetros, Z arriba. Mismas piezas, mismo archivo. Las piezas con
 * el mismo `part` se mueven juntas (ver src/utils/animations).
 */
export const write3mf = (output, palette, pieces) => {
	const objects = pieces.map(({ vertices, triangles, part }, i) => {
		const points = vertices
			.map(([x, y, z]) => `<vertex x="${x.toFixed(4)}" y="${y.toFixed(4)}" z="${z.toFixed(4)}"/>`)
			.join("");
		const faces = triangles
			.map(({ color, corners: [a, b, c] }) => `<triangle v1="${a}" v2="${b}" v3="${c}" pid="1" p1="${palette.indexOf(color)}"/>`)
			.join("");
		return `<object id="${i + 2}" type="model"${part ? ` partnumber="${part}"` : ""} pid="1" pindex="0"><mesh><vertices>${points}</vertices><triangles>${faces}</triangles></mesh></object>`;
	});
	const model = `<?xml version="1.0" encoding="UTF-8"?>
<model unit="millimeter" xml:lang="es-MX" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:m="http://schemas.microsoft.com/3dmanufacturing/material/2015/02"><resources><m:colorgroup id="1">${palette.map((color) => `<m:color color="${color}FF"/>`).join("")}</m:colorgroup>${objects.join("")}</resources><build>${pieces.map((_, i) => `<item objectid="${i + 2}"/>`).join("")}</build></model>`;

	writeFileSync(
		output,
		zipSync(
			{
				"[Content_Types].xml": strToU8(
					`<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>`
				),
				"_rels/.rels": strToU8(
					`<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rel0" Target="/3D/3dmodel.model" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>`
				),
				"3D/3dmodel.model": strToU8(model),
			},
			{ level: 9, mtime: new Date("2026-01-01T00:00:00") }
		)
	);
	console.log(`${output}: ${pieces.length} piezas`);
};
