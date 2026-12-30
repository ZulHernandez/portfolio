import { MathUtils, TetrahedronGeometry, Vector3 } from "three";
import type { CreateAnimation } from ".";
import { createGesture } from "./gesture";

// Volcanes de Ío, la luna con más actividad volcánica del sistema solar. Casi sin
// aire ni gravedad, lo que lanzan se abre como paraguas y cae despacio.

export const SHARDS = 14;
export const MAX_HEIGHT = 0.24;
const SHARD_SIZE = 0.05;
const SPREAD = 0.38; // qué tan lejos del cráter caen
const SINK = 0.08; // terminan bajo la superficie, que es curva
const FLIGHT_MS = 1000;
const STAGGER_MS = 500;
export const ERUPTION_MS = FLIGHT_MS + STAGGER_MS;
const FLOOR = -1 + SHARD_SIZE; // la luna mide 1 de radio y descansa en el piso
const SPIN = 1; // lo que gira la luna durante una erupción, en radianes

// Amarillo claro al salir, naranja en lo alto y rojo oscuro al caer.
const LAVA = [
	new Vector3(1, 0.98, 0.72),
	new Vector3(1, 0.66, 0.16),
	new Vector3(0.84, 0.22, 0.05),
	new Vector3(0.36, 0.04, 0.04),
];
// Uno de cada tres es ceniza: de frente, lo claro se pierde en las zonas amarillas.
const ASH = [
	new Vector3(0.5, 0.1, 0.05),
	new Vector3(0.24, 0.05, 0.07),
	new Vector3(0.16, 0.04, 0.07),
	new Vector3(0.16, 0.04, 0.07),
];

export const createEruptions: CreateAnimation = ({ root, camera, addPart }) => {
	const geometry = new TetrahedronGeometry(SHARD_SIZE);
	const shards = Array.from({ length: SHARDS }, (_, i) => {
		const part = addPart(geometry);
		part.mesh.visible = false;
		return { ...part, heat: i % 3 === 1 ? ASH : LAVA, delay: 0, height: 0, out: new Vector3(), size: 1, turn: 0 };
	});

	const vent = new Vector3();
	const last = new Vector3();
	const spot = new Vector3();
	const eye = new Vector3();
	let scale = 1;
	let entered = false;

	// Hacia dónde ve ese punto de la luna cuando ha girado `spin` más.
	const lookAhead = (spin: number) =>
		spot.copy(vent).transformDirection(root.matrixWorld).applyAxisAngle(root.up, spin);

	const inFront = () => {
		eye.copy(camera.position).normalize();
		return [0, SPIN].every((spin) => lookAhead(spin).dot(eye) > 0.15);
	};

	// En un visor angosto la luna casi toca los lados: ahí la erupción es más chica.
	const fitWidth = () => {
		const halfWidth = camera.position.length() * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect;
		const fits = [0.2, 0.5, 0.8].map((part) => part * SPIN).map((spin) => {
			const x = Math.min(1, Math.abs(lookAhead(spin).x));
			return (halfWidth - SHARD_SIZE - x) / (MAX_HEIGHT * x + SPREAD * Math.sqrt(1 - x * x));
		});
		return MathUtils.clamp(Math.min(...fits), 0.3, 1);
	};

	const start = () => {
		// Cualquier punto de la luna, con la misma probabilidad: adelante o atrás, al
		// norte o al sur. Solo se evita repetir junto al anterior y, cuando entra el
		// mouse, que quede donde no se ve.
		last.copy(vent);
		for (let tries = 0; tries < 100; tries++) {
			vent.randomDirection();
			if (vent.dot(last) < 0.8 && (!entered || inFront())) break;
		}
		scale = fitWidth();

		// Cualquier eje sirve, mientras no apunte casi igual que el volcán.
		const axis = Math.abs(vent.y) > 0.9 ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0);
		const side = axis.cross(vent).normalize();
		const up = new Vector3().crossVectors(vent, side);
		shards.forEach((shard, i) => {
			// Repartidos en círculo; unos caen lejos y otros suben casi derecho.
			const angle = ((i + Math.random() * 0.7) / SHARDS) * Math.PI * 2;
			const reach = scale * SPREAD * (i % 3 ? MathUtils.randFloat(0.7, 1) : MathUtils.randFloat(0.15, 0.45));
			shard.out.copy(side).multiplyScalar(Math.cos(angle)).addScaledVector(up, Math.sin(angle));
			shard.out.multiplyScalar(reach);
			shard.height = scale * MAX_HEIGHT * MathUtils.randFloat(0.65, 1);
			shard.delay = Math.random() * STAGGER_MS;
			shard.size = MathUtils.randFloat(0.7, 1.2);
			shard.turn = MathUtils.randFloatSpread(14);
		});
		return ERUPTION_MS;
	};

	const gesture = createGesture({
		// Más seguido que otros gestos, porque la mitad ocurre del otro lado.
		rest: [1.5, 3],
		start,
		pose: (age) => {
			for (const { mesh, tint, heat, delay, height, out, size, turn } of shards) {
				const t = (age - delay) / FLIGHT_MS;
				mesh.visible = t > 0 && t < 1;
				if (!mesh.visible) continue;
				// Se abre rápido al subir y cae casi en vertical: la forma de paraguas.
				const rise = 4 * height * t * (1 - t) - SINK * t * t;
				mesh.position.copy(vent).multiplyScalar(1 + rise).addScaledVector(out, t * (2 - t));
				mesh.position.y = Math.max(mesh.position.y, FLOOR);
				mesh.rotation.set(turn * t, turn * t * 0.7, 0);
				mesh.scale.setScalar(size * (1 - t * 0.4));
				const cooled = t * (heat.length - 1);
				const step = Math.floor(cooled);
				tint.lerpVectors(heat[step], heat[step + 1], cooled - step);
			}
		},
	});

	return {
		...gesture,
		onEnter: () => {
			entered = true;
			gesture.onEnter?.();
			entered = false;
		},
	};
};
