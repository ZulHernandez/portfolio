import { MathUtils, TetrahedronGeometry, Vector3 } from "three";
import type { CreateAnimation } from ".";

// Volcanes de Ío, la luna con más actividad volcánica del sistema solar. Casi sin
// aire ni gravedad, lo que lanzan se abre como paraguas y cae despacio.

// Manchas oscuras de io.texture.png, repartidas alrededor para que siempre haya
// alguna a la vista. Van en el norte porque a los lados la luna casi toca la orilla
// del visor y ahí se cortaría la erupción. Son direcciones desde el centro.
const VENTS = [
	new Vector3(-0.74, 0.57, 0.35),
	new Vector3(-0.08, 0.67, 0.74),
	new Vector3(0.5, 0.85, 0.16),
	new Vector3(-0.12, 0.81, -0.57),
].map((vent) => vent.normalize());

export const SHARDS = 14;
export const MAX_HEIGHT = 0.24;
const SHARD_SIZE = 0.05;
const SPREAD = 0.38; // qué tan lejos del cráter caen
const SINK = 0.08; // terminan bajo la superficie, que es curva
const FLIGHT_MS = 1000;
const STAGGER_MS = 500;
export const ERUPTION_MS = FLIGHT_MS + STAGGER_MS;
const HALF_WAY_SPIN = 0.45;
const REST_MS = { min: 3000, max: 5000 };
export const HOVER_COOLDOWN_MS = 2500;

// Amarillo claro al salir, naranja en lo alto y rojo oscuro al caer.
const HEAT = [
	new Vector3(1, 0.96, 0.62),
	new Vector3(1, 0.62, 0.16),
	new Vector3(0.84, 0.25, 0.06),
	new Vector3(0.42, 0.05, 0.04),
];

export const createEruptions: CreateAnimation = ({ root, camera, addPart }) => {
	const geometry = new TetrahedronGeometry(SHARD_SIZE);
	const shards = Array.from({ length: SHARDS }, () => {
		const part = addPart(geometry);
		part.mesh.visible = false;
		return { ...part, delay: 0, height: 0, out: new Vector3(), size: 1, turn: 0 };
	});

	let vent = VENTS[0];
	let age = Infinity;
	let wait = 1200;
	const spot = new Vector3();
	const eye = new Vector3();

	// Que se recorte contra el fondo: a media erupción, con lo que habrá girado la
	// luna, el volcán debe estar cerca de la orilla y no de frente.
	const onEdge = (candidate: Vector3) => {
		spot.copy(candidate).transformDirection(root.matrixWorld).applyAxisAngle(root.up, HALF_WAY_SPIN);
		return Math.abs(spot.dot(eye.copy(camera.position).normalize())) < 0.35;
	};

	const erupt = () => {
		const others = VENTS.filter((candidate) => candidate !== vent);
		const visible = others.filter(onEdge);
		const options = visible.length ? visible : onEdge(vent) ? [vent] : others;
		vent = options[Math.floor(Math.random() * options.length)];
		age = 0;
		wait = MathUtils.randFloat(REST_MS.min, REST_MS.max);

		const side = new Vector3(0, 1, 0).cross(vent).normalize();
		const up = new Vector3().crossVectors(vent, side);
		shards.forEach((shard, i) => {
			// Repartidos en círculo; unos caen lejos y otros suben casi derecho.
			const angle = ((i + Math.random() * 0.7) / SHARDS) * Math.PI * 2;
			const reach = SPREAD * (i % 3 ? MathUtils.randFloat(0.7, 1) : MathUtils.randFloat(0.15, 0.45));
			shard.out.copy(side).multiplyScalar(Math.cos(angle)).addScaledVector(up, Math.sin(angle));
			shard.out.multiplyScalar(reach);
			shard.height = MAX_HEIGHT * MathUtils.randFloat(0.65, 1);
			shard.delay = Math.random() * STAGGER_MS;
			shard.size = MathUtils.randFloat(0.7, 1.2);
			shard.turn = MathUtils.randFloatSpread(14);
		});
	};

	return {
		update: (elapsedMs) => {
			age += elapsedMs;
			if (age >= ERUPTION_MS) {
				wait -= elapsedMs;
				if (wait <= 0) erupt();
			}
			for (const { mesh, tint, delay, height, out, size, turn } of shards) {
				const t = (age - delay) / FLIGHT_MS;
				mesh.visible = t > 0 && t < 1;
				if (!mesh.visible) continue;
				// Se abre rápido al subir y cae casi en vertical: la forma de paraguas.
				const rise = 4 * height * t * (1 - t) - SINK * t * t;
				mesh.position.copy(vent).multiplyScalar(1 + rise).addScaledVector(out, t * (2 - t));
				mesh.rotation.set(turn * t, turn * t * 0.7, 0);
				mesh.scale.setScalar(size * (1 - t * 0.4));
				const heat = t * (HEAT.length - 1);
				const step = Math.floor(heat);
				tint.lerpVectors(HEAT[step], HEAT[step + 1], heat - step);
			}
		},
		onEnter: () => {
			if (age >= HOVER_COOLDOWN_MS) erupt();
		},
	};
};
