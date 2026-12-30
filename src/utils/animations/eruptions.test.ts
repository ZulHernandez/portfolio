import { BufferGeometry, Group, Mesh, PerspectiveCamera, Vector3, Vector4 } from "three";
import { describe, expect, it } from "vitest";
import { createEruptions, ERUPTION_MS, MAX_HEIGHT, SHARDS } from "./eruptions";
import { COOLDOWN_MS } from "./gesture";

const FRAME_MS = 33;

const setup = (aspect = 1.4) => {
	const meshes: Mesh[] = [];
	const root = new Group();
	const camera = new PerspectiveCamera(30, aspect);
	camera.position.set(0, 1.2, 3.9);
	const animation = createEruptions({
		root,
		camera,
		part: () => new Group(),
		tint: () => new Vector3(),
		sweep: new Vector4(),
		addPart: (geometry: BufferGeometry) => {
			const mesh = new Mesh(geometry);
			meshes.push(mesh);
			return { mesh, tint: new Vector3() };
		},
	});
	const flying = () => meshes.filter((mesh) => mesh.visible);
	const run = (ms: number, onFrame?: () => void) => {
		for (let time = 0; time < ms; time += FRAME_MS) {
			root.rotation.y += (FRAME_MS / 1000) * 0.7;
			root.updateMatrixWorld();
			animation.update(FRAME_MS);
			onFrame?.();
		}
	};
	// Dónde nace cada erupción, vista desde la cámara.
	const watch = (count: number, onStart: (spot: Vector3) => void, trigger?: () => void) => {
		for (let seen = 0, was = false; seen < count; ) {
			if (!was) trigger?.();
			run(FRAME_MS);
			const [first] = flying();
			if (first && !was) {
				seen++;
				onStart(first.position.clone().applyMatrix4(root.matrixWorld).normalize());
			}
			was = Boolean(first);
		}
	};
	return { animation, meshes, camera, root, flying, run, watch };
};

describe("createEruptions", () => {
	it("keeps IO under the 600 triangle limit", () => {
		const { meshes } = setup();
		const triangles = meshes.reduce((sum, { geometry }) => sum + geometry.getAttribute("position").count / 3, 0);
		expect(meshes).toHaveLength(SHARDS);
		expect(500 + triangles).toBeLessThanOrEqual(600);
	});

	it("erupts on its own, stays low and rests between eruptions", () => {
		const { flying, run } = setup();
		let frames = 0;
		let quiet = 0;
		let highest = 0;
		run(20000, () => {
			if (flying().length) frames++;
			else quiet++;
			for (const { position } of flying()) highest = Math.max(highest, position.length());
		});
		expect(frames).toBeGreaterThan(0);
		expect(quiet).toBeGreaterThan(frames);
		expect(highest).toBeLessThanOrEqual(1 + MAX_HEIGHT + 0.05);
	});

	it("erupts when the mouse enters, but not again until it cools down", () => {
		const { animation, flying, run } = setup();
		animation.onEnter?.();
		run(600);
		expect(flying().length).toBeGreaterThan(0);

		animation.onEnter?.();
		run(ERUPTION_MS - 600);
		expect(flying()).toHaveLength(0);

		run(COOLDOWN_MS);
		animation.onEnter?.();
		run(600);
		expect(flying().length).toBeGreaterThan(0);
	});

	it("erupts evenly in front and behind, north and south", () => {
		const { camera, watch } = setup();
		const total = 2000;
		let front = 0;
		let north = 0;
		watch(total, (spot) => {
			if (spot.dot(camera.position) > 0) front++;
			if (spot.y > 0) north++;
		});
		for (const share of [front / total, north / total]) {
			expect(share).toBeGreaterThan(0.45);
			expect(share).toBeLessThan(0.55);
		}
	});

	it("erupts on the visible side when the mouse enters", () => {
		const { animation, camera, watch } = setup();
		let front = 0;
		watch(
			200,
			(spot) => {
				if (spot.dot(camera.position) > 0) front++;
			},
			() => animation.onEnter?.()
		);
		expect(front).toBe(200);
	});

	it("never crosses the floor or the sides of a narrow viewer", () => {
		const { camera, root, flying, run } = setup(0.68);
		// La luna ocupa el 90 % del ancho, como en la página del caso.
		camera.position.setLength(1 / 0.9 / 0.68 / Math.tan(Math.PI / 12));
		let lowest = 0;
		let widest = 0;
		run(600000, () => {
			for (const { position } of flying()) {
				lowest = Math.min(lowest, position.y);
				widest = Math.max(widest, Math.abs(position.clone().applyMatrix4(root.matrixWorld).x));
			}
		});
		expect(lowest).toBeGreaterThan(-1);
		expect(widest).toBeLessThan(1 / 0.9);
	});
});
