// Igual que experienceAssets.ts: las imágenes/gifs SÍ siguen viviendo en
// código (a diferencia de título, descripción, tags y fechas, que ahora
// están en public/data/works.json), porque son binarios que pasan por el
// pipeline de build de Vite. Dar de alta un caso con media NUEVA sigue
// necesitando este archivo + un deploy normal; cambiar texto/tags/fechas de
// un caso ya existente no toca nada de esto.
//
// La llave es `slug`, la misma que usa cada entrada de works.json.

import IO from "../../assets/imgs/home/IO.webp";
import IOmodel from "../../assets/3d/IO.glb";

import TOPITO from "../../assets/imgs/home/TOPITO.webp";
import TOPITOmodel from "../../assets/3d/TOPITO.glb";

import ARTE from "../../assets/imgs/home/ARTE.webp";
import ARTEmodel from "../../assets/3d/ARTE.glb";

import GLUE from "../../assets/imgs/home/GLUE.webp";
import GLUEgif from "../../assets/imgs/gifs/GLUE.mp4";
import GLUEmodel from "../../assets/3d/GLUE.glb";

import MOVILIDAD from "../../assets/imgs/home/MOVILIDAD.webp";
import MOVILIDADgif from "../../assets/imgs/gifs/MOVILIDAD.mp4";
import MOVILIDADmodel from "../../assets/3d/MOVILIDAD.glb";

import ACTIVA from "../../assets/imgs/home/ACTIVA.webp";
import ACTIVAgif from "../../assets/imgs/gifs/ACTIVA.mp4";
import ACTIVAmodel from "../../assets/3d/ACTIVA.glb";

import HUBBUB from "../../assets/imgs/home/HUBBUB.webp";
import HUBBUBgif from "../../assets/imgs/gifs/HUBBUB.mp4";
import HUBBUBmodel from "../../assets/3d/HUBBUB.glb";

import GALERIA from "../../assets/imgs/home/GALERIA.webp";
import GALERIAgif from "../../assets/imgs/gifs/GALERIA.mp4";
import GALERIAmodel from "../../assets/3d/GALERIA.glb";

import GOOK from "../../assets/imgs/home/GOOK.webp";
import GOOKgif from "../../assets/imgs/gifs/GOOK.mp4";
import GOOKmodel from "../../assets/3d/GOOK.glb";

import galileo from "../../assets/imgs/home/galileo.svg";
import liver from "../../assets/imgs/home/liverpool.svg";
import uam from "../../assets/imgs/home/uma.svg";
import marsoft from "../../assets/imgs/home/marsoft.svg";
import gook from "../../assets/imgs/home/gook.svg";

import type { WorkModel } from "../../types";

export interface WorkAssetEntry {
	cover: string;
	/** Video de la tarjeta; solo hace falta si no hay modelo 3D. */
	covergif?: string;
	model?: WorkModel;
	logos: string[];
}

/** Media por `work.slug` (ver public/data/works.json). */
export const WORK_ASSETS: Record<string, WorkAssetEntry> = {
	io: {
		cover: IO,
		model: {
			src: IOmodel,
			background: "#4a4690",
			textured: true,
			ambient: 0.5,
			solid: true,
			view: { spin: 1.45, tilt: 0.3 },
		},
		logos: [galileo],
	},
	topito: {
		cover: TOPITO,
		model: {
			src: TOPITOmodel,
			background: "#ffd98a",
			textured: true,
			ambient: 0.66,
			solid: true,
			view: { spin: 0.95, tilt: 0.45 },
		},
		logos: [galileo],
	},
	arte: {
		cover: ARTE,
		model: {
			src: ARTEmodel,
			background: "#c9c9ce",
			textured: true,
			ambient: 0.66,
			solid: true,
			view: { spin: 1.85, tilt: 0.3 },
		},
		logos: [galileo],
	},
	glue: {
		cover: GLUE,
		covergif: GLUEgif,
		model: {
			src: GLUEmodel,
			background: "#d8caff",
			textured: true,
			view: { spin: 5.3, tilt: 0.6 },
			palette: {
				FAFBEF: "#e0119d",
				"202020": "#46206e",
				"4881D0": "#7d2a80",
				F3F3F3: "#ee7a1c",
			},
		},
		logos: [liver],
	},
	movilidad: {
		cover: MOVILIDAD,
		covergif: MOVILIDADgif,
		model: {
			src: MOVILIDADmodel,
			background: "#b4e3fd",
			textured: true,
			ambient: 0.6,
			zoom: 0.96,
			view: { spin: 0.6, tilt: 0.32 },
		},
		logos: [liver],
	},
	activa: {
		cover: ACTIVA,
		covergif: ACTIVAgif,
		model: {
			src: ACTIVAmodel,
			background: "#fcc4d3",
			textured: true,
			ambient: 0.8,
			zoom: 0.92,
			// Caras a medias, como la semitransparencia de PS1, y canto casi sólido.
			translucent: { F07FAA: 0.4, FFE3EC: 0.8 },
		},
		logos: [liver],
	},
	hubbub: {
		cover: HUBBUB,
		covergif: HUBBUBgif,
		model: {
			src: HUBBUBmodel,
			background: "#fddfb9",
			textured: true,
			ambient: 0.66,
			solid: true,
			view: { spin: 0.7, tilt: 0.6 },
		},
		logos: [uam],
	},
	galeria: {
		cover: GALERIA,
		covergif: GALERIAgif,
		model: {
			src: GALERIAmodel,
			background: "#b1b9fe",
			textured: true,
			ambient: 0.66,
			solid: true,
			cutout: true,
			zoom: 0.84,
			view: { spin: 0.75, tilt: 0.6 },
		},
		logos: [liver],
	},
	gook: {
		cover: GOOK,
		covergif: GOOKgif,
		model: {
			src: GOOKmodel,
			background: "#c1ffc3",
			textured: true,
			ambient: 0.7,
			solid: true,
			translucent: { "97D04F": 0.42, F2FFF2: 0.5 },
			view: { spin: 0.75, tilt: 0.45 },
		},
		logos: [marsoft, gook],
	},
};
