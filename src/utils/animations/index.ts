import type { BufferGeometry, Mesh, Object3D, PerspectiveCamera, Vector3 } from "three";

/** Lo que el visor (ps1Scene.ts) le presta a la animación de un modelo. */
export interface AnimationStage {
	/** El modelo, que gira; lo que se le agrega gira con él. */
	root: Object3D;
	camera: PerspectiveCamera;
	/** Parte móvil del modelo, por el nombre que le puso scripts/models. */
	part: (name: string) => Object3D;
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
} satisfies Record<string, () => Promise<CreateAnimation>>;

export type AnimationName = keyof typeof MODEL_ANIMATIONS;
