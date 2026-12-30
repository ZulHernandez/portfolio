import type { BufferGeometry, Mesh, Object3D, PerspectiveCamera, Vector3, Vector4 } from "three";

/** Lo que el visor (ps1Scene.ts) le presta a la animación de un modelo. */
export interface AnimationStage {
	/** El modelo, que gira; lo que se le agrega gira con él. */
	root: Object3D;
	camera: PerspectiveCamera;
	/** Parte móvil del modelo, por el nombre que le puso scripts/models. */
	part: (name: string) => Object3D;
	/** Color de una pieza (RGB de 0 a 1), por su color original y la parte en que está. */
	tint: (color: string, part?: string) => Vector3;
	/** Banda de luz sobre el plástico translúcido: dirección (x, y, z) y dónde va (w). */
	sweep: Vector4;
	/** Agrega una pieza que brilla con luz propia; `tint` es su color (RGB de 0 a 1). */
	addPart: (geometry: BufferGeometry) => { mesh: Mesh; tint: Vector3 };
}

export interface ModelAnimation {
	/** Avanza la animación antes de dibujar cada cuadro. */
	update: (elapsedMs: number) => void;
	/** El mouse entró al visor. */
	onEnter?: () => void;
}

export type CreateAnimation = (stage: AnimationStage) => ModelAnimation;

// Una animación por archivo. Cada una se descarga solo con el modelo que la usa
// (`animation` en worksAssets.ts).
export const MODEL_ANIMATIONS = {
	eruptions: () => import("./eruptions").then(({ createEruptions }) => createEruptions),
	typing: () => import("./typing").then(({ createTyping }) => createTyping),
	clicking: () => import("./clicking").then(({ createClicking }) => createClicking),
	building: () => import("./building").then(({ createBuilding }) => createBuilding),
	charging: () => import("./charging").then(({ createCharging }) => createCharging),
	paying: () => import("./paying").then(({ createPaying }) => createPaying),
	playing: () => import("./playing").then(({ createPlaying }) => createPlaying),
} satisfies Record<string, () => Promise<CreateAnimation>>;

export type AnimationName = keyof typeof MODEL_ANIMATIONS;
