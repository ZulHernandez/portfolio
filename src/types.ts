// Tipos compartidos entre componentes/datos. Centralizados aquí para no
// redefinir la misma forma de dato en cada archivo que la consume.

import type { Dispatch, SetStateAction } from "react";
import type { AccentColorKey } from "./utils/accentColors";
import type { AnimationName } from "./utils/animations";

/** Contexto de navegación (ruta activa + estado del menú móvil). */
export interface NavigationContextValue {
	ruta: string;
	setRuta: Dispatch<SetStateAction<string>>;
	amplio: boolean;
	setAmplio: Dispatch<SetStateAction<boolean>>;
	/** Hueco del header de celular donde CoNavLeft pinta el índice del caso. */
	indexSlot: HTMLElement | null;
	setIndexSlot: Dispatch<SetStateAction<HTMLElement | null>>;
}

/** Una red social (CoNav, CoConozca). */
export interface RedItem {
	icon: string;
	text: string;
	url: string;
}

/** Un texto que existe en los dos idiomas soportados por el sitio. */
export interface Bilingual<T = string> {
	en: T;
	es: T;
}

/**
 * Un puesto/colaboración, la unidad de dato de public/data/experience.json —
 * la fuente única que alimenta CoTimeline, CoColab (home) y RoResume. Ver el
 * comentario al inicio de ese archivo para el detalle de cada campo y de
 * `presence` (qué secciones muestran este puesto).
 */
export interface ExperienceJob {
	slug: string;
	group: string | null;
	name: string;
	company: string;
	role: Bilingual;
	startDate: string;
	endDate: string | null;
	top: string | null;
	/** Sitio del proyecto. En el currículum va en lugar de la ciudad y las fechas. */
	link?: string;
	presence: {
		timeline: boolean;
		collab: boolean;
		resume: "experience" | "projects" | null;
	};
	bullets?: {
		collab?: Bilingual<string[]>;
		resume?: Bilingual<string[]>;
	};
}

/** Un grupo de la línea del tiempo (freelance, empresa, ...) y su color de acento. */
export interface ExperienceGroupMeta {
	key: string;
	color: AccentColorKey;
}

/** Forma completa de public/data/experience.json. */
export interface ExperienceData {
	location: Bilingual;
	/** Fecha real de inicio de carrera (usada por CoHola para "X años de experiencia") — no
	 * necesariamente igual al `startDate` del job más antiguo en `jobs` (puede haber trabajo
	 * freelance/autodidacta previo que no está dado de alta como job individual). */
	careerStartDate: string;
	groups: ExperienceGroupMeta[];
	jobs: ExperienceJob[];
}

/**
 * Un caso de portafolio, la unidad de dato de public/data/works.json — la
 * fuente única que alimenta CoTrabajos (home y works). `hasDetail` indica si
 * existe una página de caso de estudio propia en /works/<slug> (su contenido
 * profundo vive aparte, en código + i18n bajo la llave `<slug>.*`, no aquí).
 */
export interface WorkEntry {
	slug: string;
	title: Bilingual;
	/** Parte de title.en que va en cursiva en la miniatura para compartir. */
	highlight?: string;
	description: Bilingual;
	tags: Bilingual<string[]>;
	company: string;
	startDate: string;
	endDate: string | null;
	hasDetail: boolean;
	/** Controla si aparece en "My featured works" (Home) — ver CoTrabajos.tsx. */
	featured: boolean;
}

/** Un filtro de /works. `id` va en la URL (?categoria=ia): no debe cambiar. */
export interface WorkCategory extends Bilingual {
	id: string;
}

/** Forma completa de public/data/works.json. */
export interface WorksData {
	/** Orden de los filtros en /works; un tag que no esté aquí va al final. */
	categories: WorkCategory[];
	works: WorkEntry[];
}

/** Modelo 3D de una tarjeta y el color de fondo de su visor. */
export interface WorkModel {
	src: string;
	background: string;
	/** Colores del sitio por color original en 3D Builder (hex sin #, en mayúsculas). */
	palette?: Record<string, string>;
	/** Muestra la textura pintada por `npm run model`. */
	textured?: boolean;
	/** Luz mínima de las caras en sombra, de 0 a 1 (0.5 si no se indica). */
	ambient?: number;
	/** Acerca (> 1) o aleja (< 1) la cámara; nunca deja que el modelo se corte. */
	zoom?: number;
	/** Vista inicial en radianes: giro del modelo y altura de la cámara. */
	view?: { spin: number; tilt: number };
	/** Oculta el reverso de las caras. Para piezas cerradas con paredes muy delgadas. */
	solid?: boolean;
	/** Lo negro puro de la textura es un hueco, como en las rejas de PS1. */
	cutout?: boolean;
	/** Piezas de plástico translúcido: color original en 3D Builder -> opacidad (0 a 1). */
	translucent?: Record<string, number>;
	/**
	 * Pieza de vidrio, como la pantalla de un tubo: color original en 3D Builder y punto
	 * del .glb donde se le ve un destello redondo.
	 */
	glass?: { color: string; glint: [number, number, number] };
	/** Gesto propio del modelo (ver utils/animations). Se omite con "reducir movimiento". */
	animation?: AnimationName;
}

/**
 * Un caso de portafolio ya resuelto al idioma activo, listo para mostrarse
 * (CoTrabajos/CoWorkList/CoWorkCard) — ver utils/worksData.ts#toTrabajoItem.
 */
export interface TrabajoItem {
	slug: string;
	cover: string;
	covergif?: string;
	/** Modelo 3D (.glb) que reemplaza a la imagen y al video en la tarjeta. */
	model?: WorkModel;
	logo: string[];
	link?: string;
	title: string;
	description: string;
	tags: string[];
	dateLabel: string;
	company: string;
}
