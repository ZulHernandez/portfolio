import {
	BackSide,
	Box3,
	Color,
	DoubleSide,
	EqualStencilFunc,
	FrontSide,
	Group,
	IncrementStencilOp,
	Mesh,
	NoColorSpace,
	type Object3D,
	PerspectiveCamera,
	PlaneGeometry,
	Scene,
	ShaderMaterial,
	Sphere,
	SRGBColorSpace,
	type Texture,
	Vector2,
	Vector3,
	Vector4,
	WebGLRenderer,
	type MeshStandardMaterial,
} from "three";
import type { WorkModel } from "../types";
import { MODEL_ANIMATIONS } from "./animations";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// Receta de la estética PS1:
// - Se dibuja a 240 líneas y el navegador agranda los pixeles sin suavizar.
// - Los vértices se ajustan a una rejilla, lo que produce el temblor clásico.
// - La luz se calcula por cara, no por pixel, y sin brillos ni reflejos.
// - El color se reduce a 5 bits por canal con dithering 4x4.
// - La textura es chica, sin suavizar y sin corregir la perspectiva: por eso
//   "baila" al girar. La genera scripts/bakeTexture.mjs.
// - El piso no existe: el reflejo es el mismo modelo volteado hacia abajo y la
//   sombra es el modelo aplastado sobre el piso, de un solo tono y borde duro.
// - El plástico translúcido se mezcla parejo con lo que tiene detrás y lleva una
//   banda de brillo de borde duro que lo cruza al girar.
// - El fondo se aclara hacia el centro, como luz de estudio, por escalones.
// - Encima de todo, un grano fino que se nota más en los tonos oscuros.
// - 30 cuadros por segundo.
const INTERNAL_HEIGHT = 240;
const FRAME_MS = 1000 / 30;
const SPIN_PER_SECOND = 0.7;
const DRAG_SPEED = 0.01;
const TOUCH_WAIT_MS = 1500;
const RETURN_MS = 900;
const MAX_FILL = 0.9;
const REFLECTION_STRENGTH = 0.45;
const MAX_REFLECTION = 0.3; // en modelos altos el reflejo no sigue creciendo
const SHADOW_STRENGTH = 0.5;
const GLOW_STRENGTH = 0.42; // cuánto se acerca a blanco el centro del fondo
const TRANSLUCENT_SHADOW = 0.22;
const TRANSLUCENT_REFLECTION = 0.25;
const GRAIN_STRENGTH = 0.11;
const GRAIN_MS = 100; // el grano cambia 10 veces por segundo
// Gris de la textura que deja igual el color (NEUTRAL en scripts/bakeTexture.mjs).
const TEXTURE_NEUTRAL = 200 / 255;
// Qué tanto se acerca a blanco la banda de brillo.
const PLASTIC_GLOSS = "0.55";
const GLASS_GLOSS = "0.26"; // deja ver la imagen de la pantalla
const SWEEP_AWAY = 9; // fuera de cualquier modelo
const SPIN_UP_MS = 600;
const START_VIEW = { spin: Math.PI / 4, tilt: 0.6 };
const MIN_TILT = 0.1;
const MAX_TILT = 1.3;

const vertexShader = /* glsl */ `
	uniform vec2 uGrid;
	uniform vec3 uLight;
	uniform float uFloor;
	uniform float uAmbient;
	varying float vShade;
	varying float vHeight;
	varying vec3 vMapUv;
	varying float vGloss;
	uniform vec4 uSweep;
	varying float vSweep;
	#ifdef GLASS
		uniform vec3 uGlint;
		varying vec2 vGlint;
	#endif

	void main() {
		vec4 world = modelMatrix * vec4(position, 1.0);
		vHeight = world.y - uFloor;
		#ifdef REFLECTION
			world.y = uFloor - vHeight;
		#endif
		#ifdef SHADOW
			world.xyz -= uLight * (vHeight / uLight.y);
		#endif

		vec4 clip = projectionMatrix * viewMatrix * world;
		clip.xy = floor(clip.xy / clip.w * uGrid + 0.5) / uGrid * clip.w;
		gl_Position = clip;
		#ifdef TEXTURED
			// Multiplicar por w cancela la corrección de perspectiva, como en PS1.
			vMapUv = vec3(uv, 1.0) * clip.w;
		#endif

		vec3 n = normalize(mat3(modelMatrix) * normal);
		// La banda es diagonal en pantalla y se recorre según hacia dónde ve la cara.
		vGloss = world.x * 0.8 + world.y * 0.6 - n.x * 2.4;
		vSweep = dot(position, uSweep.xyz) - uSweep.w;
		#ifdef GLASS
			// Más lenta que en el plástico, para que cruce la pantalla durante más giro.
			vGloss = world.x * 0.8 + world.y * 0.6 - n.x * 1.3 + 0.72;
			vGlint = vec2(position.z - uGlint.z - n.x * 0.08, position.y - uGlint.y);
		#endif
		vShade = uAmbient + (1.15 - uAmbient) * max(dot(n, uLight), 0.0) + 0.12 * n.y;
	}
`;

// Trama y fondo, compartidos por el modelo (reflejo) y el fondo mismo.
const backdropChunk = /* glsl */ `
	uniform vec2 uGrid;
	uniform vec3 uBackground;
	uniform float uGrain;
	uniform float uSeed;

	float noise() {
		vec3 p = fract(vec3(floor(gl_FragCoord.xy) + uSeed * vec2(17.13, 31.71), uSeed).xyx * 0.1031);
		p += dot(p, p.yzx + 33.33);
		return fract((p.x + p.y) * p.z) - 0.5;
	}

	vec3 grain(vec3 color) {
		float light = dot(color, vec3(0.3, 0.59, 0.11));
		return clamp(color + noise() * uGrain * mix(1.0, 0.25, light), 0.0, 1.0);
	}

	float bayer2(vec2 p) {
		p = floor(p);
		return fract(p.x / 2.0 + p.y * p.y * 0.75);
	}

	// Óvalo claro que llega a las orillas del visor, donde queda el color de fondo.
	vec3 backdrop(float threshold) {
		vec2 fromCenter = gl_FragCoord.xy / (uGrid * 2.0) - 1.0;
		float glow = max(1.0 - length(fromCenter), 0.0);
		return mix(uBackground, vec3(1.0), floor(glow * 8.0 + threshold) / 8.0 * ${GLOW_STRENGTH.toFixed(2)});
	}

	float ditherThreshold() {
		return bayer2(gl_FragCoord.xy * 0.5) * 0.25 + bayer2(gl_FragCoord.xy);
	}
`;

const backdropVertexShader = /* glsl */ `
	void main() {
		gl_Position = vec4(position.xy, 1.0, 1.0);
	}
`;

const backdropFragmentShader = /* glsl */ `
	${backdropChunk}
	void main() {
		gl_FragColor = vec4(grain(backdrop(ditherThreshold())), 1.0);
	}
`;

const fragmentShader = /* glsl */ `
	${backdropChunk}
	uniform vec3 uColor;
	uniform float uFade;
	uniform sampler2D uMap;
	uniform float uOpacity;
	uniform float uShadow;
	uniform float uReflection;
	varying float vShade;
	varying float vHeight;
	varying vec3 vMapUv;
	varying float vGloss;
	varying float vSweep;
	#ifdef GLASS
		varying vec2 vGlint;
	#endif

	void main() {
		float opacity = uOpacity;
		#ifdef CUTOUT
			if (texture2D(uMap, vMapUv.xy / vMapUv.z).r < 0.02) discard;
		#endif
		#ifdef SHADOW
			// Un tono más oscuro y saturado del fondo, no negro.
			vec3 tone = uBackground * uBackground * uBackground * 0.55;
			gl_FragColor = vec4(tone, uShadow * (1.0 + noise() * uGrain));
			return;
		#endif

		float threshold = ditherThreshold();
		vec3 paint = vec3(1.0);
		#ifdef TEXTURED
			paint = texture2D(uMap, vMapUv.xy / vMapUv.z).rgb / ${TEXTURE_NEUTRAL.toFixed(4)};
		#endif
		vec3 color = min(uColor * vShade * paint, 1.0);
		#ifdef GLOSS
			float band = step(abs(vGloss), 0.13) + step(abs(vGloss - 0.27), 0.04);
			color = mix(color, vec3(1.0), band * GLOSS);
			// Brillo que recorre la pieza en una animación: ancho y otro delgado detrás.
			float sweep = min(step(abs(vSweep), 0.11) + step(abs(vSweep + 0.2), 0.03), 1.0);
			color = mix(color, vec3(1.0), sweep * 0.75);
			opacity = mix(opacity, max(opacity, 0.85), sweep);
		#endif
		#ifdef GLASS
			// Destello ovalado de la curva del tubo, difuminado con la trama.
			float glint = clamp(1.2 - length(vGlint * vec2(9.0, 14.0)), 0.0, 1.0);
			color = mix(color, vec3(1.0), floor(glint * 4.0 + threshold) / 4.0 * 0.7);
		#endif
		color = grain(color) * 31.0;
		color = floor(color + threshold) / 31.0;
		#ifdef REFLECTION
			// Se desvanece por escalones conforme se aleja del piso.
			float fade = floor(clamp(1.0 - vHeight / uFade, 0.0, 1.0) * 8.0 + threshold) / 8.0;
			color = mix(backdrop(threshold), color, fade * uReflection);
		#endif
		gl_FragColor = vec4(color, opacity);
	}
`;

interface Ps1SceneOptions extends WorkModel {
	autoRotate: boolean;
}

export interface Ps1Scene {
	setActive: (active: boolean) => void;
	dispose: () => void;
}

// Centro del círculo más chico que encierra el modelo visto desde arriba. Al
// girar sobre ese punto, el modelo se separa lo menos posible del centro.
const findSpinAxis = (points: Vector3[]) => {
	const axis = new Vector2(points[0].x, points[0].z);
	for (let step = 1; step <= 2000; step++) {
		let farthest = points[0];
		let max = -1;
		for (const point of points) {
			const distance = (point.x - axis.x) ** 2 + (point.z - axis.y) ** 2;
			if (distance > max) {
				max = distance;
				farthest = point;
			}
		}
		axis.x += (farthest.x - axis.x) / (step + 1);
		axis.y += (farthest.z - axis.y) / (step + 1);
	}
	return axis;
};

export const createPs1Scene = async (
	canvas: HTMLCanvasElement,
	{ src, background, palette, textured, ambient = 0.5, zoom = 1, view = START_VIEW, solid = false, cutout = false, translucent = {}, glass, animation: animationName, autoRotate }: Ps1SceneOptions
): Promise<Ps1Scene> => {
	const [gltf, createAnimation] = await Promise.all([
		new GLTFLoader().loadAsync(src),
		// Con "reducir movimiento" y en las miniaturas no hay animación que cargar.
		autoRotate && animationName ? MODEL_ANIMATIONS[animationName]() : null,
	]);

	const renderer = new WebGLRenderer({ canvas, antialias: false, stencil: true, powerPreference: "low-power" });
	renderer.setClearColor(new Color(background));

	const grid = new Vector2(1, 1);
	const light = new Vector3(0.65, 0.72, 0.3).normalize();
	const materials: ShaderMaterial[] = [];
	const meshes: Mesh[] = [];
	const tints: { mesh: Mesh; name: string; color: Vector3 }[] = [];
	const clearParts = new Map<Mesh, number>();
	const toVector = (color: Color) => {
		const { r, g, b } = color.getRGB({ r: 0, g: 0, b: 0 }, SRGBColorSpace);
		return new Vector3(r, g, b);
	};
	const uniforms = {
		uGrid: { value: grid },
		uLight: { value: light },
		uFloor: { value: 0 },
		uFade: { value: 1 },
		uAmbient: { value: ambient },
		uOpacity: { value: 1 },
		uShadow: { value: SHADOW_STRENGTH },
		uReflection: { value: REFLECTION_STRENGTH },
		uMap: { value: null as Texture | null },
		uGrain: { value: GRAIN_STRENGTH },
		uSeed: { value: 0 },
		uSweep: { value: new Vector4(0, 0, 0, SWEEP_AWAY) },
		uBackground: { value: toVector(new Color(background)) },
	};

	gltf.scene.traverse((node) => {
		if (!(node instanceof Mesh)) return;
		const source = node.material as MeshStandardMaterial;
		const uColor = { value: toVector(new Color(palette?.[source.name] ?? source.color)) };
		const map = textured ? source.map : null;
		if (map && !uniforms.uMap.value) {
			// Casi siempre es gris: cuánto se aclara u oscurece el color de la pieza.
			map.colorSpace = NoColorSpace;
			uniforms.uMap.value = map;
		}
		const isGlass = source.name === glass?.color;
		// Caras planas: cada triángulo necesita sus propias normales.
		const flat = node.geometry.index ? node.geometry.toNonIndexed() : node.geometry;
		flat.computeVertexNormals();
		node.geometry = flat;
		node.material = new ShaderMaterial({
			vertexShader,
			fragmentShader,
			side: solid ? FrontSide : DoubleSide,
			defines: {
				...(map && { TEXTURED: "", ...(cutout && { CUTOUT: "" }) }),
				...(isGlass && { GLASS: "", GLOSS: GLASS_GLOSS }),
			},
			uniforms: { ...uniforms, uColor, uGlint: { value: new Vector3(...(glass?.glint ?? [])) } },
		});
		const opacity = translucent[source.name];
		if (opacity !== undefined) {
			clearParts.set(node, opacity);
		}
		materials.push(node.material);
		meshes.push(node);
		tints.push({ mesh: node, name: source.name, color: uColor.value });
	});

	const sphere = new Box3().setFromObject(gltf.scene).getBoundingSphere(new Sphere());
	const points: Vector3[] = [];
	gltf.scene.traverse((node) => {
		if (!(node instanceof Mesh)) return;
		const position = node.geometry.getAttribute("position");
		for (let i = 0; i < position.count; i++) {
			points.push(new Vector3().fromBufferAttribute(position, i).applyMatrix4(node.matrixWorld));
		}
	});
	const axis = findSpinAxis(points);
	gltf.scene.position.sub(new Vector3(axis.x, sphere.center.y, axis.y));

	const heights = points.map((point) => point.y - sphere.center.y);
	const bottom = Math.min(...heights);
	// Un poco más abajo que la base, para que la sombra no parpadee contra ella.
	uniforms.uFloor.value = bottom - 0.01;
	uniforms.uFade.value = Math.min((Math.max(...heights) - bottom) * 0.45, MAX_REFLECTION);
	for (const mesh of meshes) {
		const { defines: own, uniforms: { uColor } } = mesh.material as ShaderMaterial;
		// El brillo del vidrio va solo en la pieza, no en su sombra ni su reflejo.
		const defines = { ...own };
		delete defines.GLASS;
		delete defines.GLOSS;
		const opacity = clearParts.get(mesh);
		const isClear = opacity !== undefined;
		const base = {
			vertexShader,
			fragmentShader,
			side: DoubleSide,
			uniforms: {
				...uniforms,
				uColor,
				uShadow: { value: isClear ? TRANSLUCENT_SHADOW : SHADOW_STRENGTH },
				uReflection: { value: isClear ? TRANSLUCENT_REFLECTION : REFLECTION_STRENGTH },
			},
		};
		const reflection = new ShaderMaterial({
			...base,
			// Al voltearse, lo que era el frente de cada cara queda al revés.
			side: solid ? BackSide : DoubleSide,
			defines: { ...defines, REFLECTION: "" },
		});
		const shadow = new ShaderMaterial({
			...base,
			defines: { ...(cutout && defines), SHADOW: "" },
			transparent: true,
			depthWrite: false,
			// Cada pixel se oscurece una sola vez aunque se encimen varias piezas.
			stencilWrite: true,
			stencilRef: 0,
			stencilFunc: EqualStencilFunc,
			stencilZPass: IncrementStencilOp,
		});
		const layers: [ShaderMaterial, number][] = [
			[reflection, 0],
			// Primero la sombra de lo sólido: donde ya la hay, no se suma la translúcida.
			[shadow, isClear ? 2 : 1],
		];
		if (isClear) {
			// Lo sólido y el piso ya están dibujados: siguen las caras de atrás y al
			// final las de enfrente, sin taparse entre ellas.
			const clear = {
				...base,
				uniforms: { ...base.uniforms, uOpacity: { value: opacity } },
				transparent: true,
				depthWrite: false,
			};
			layers.push(
				[new ShaderMaterial({ ...clear, defines, side: BackSide }), 3],
				[new ShaderMaterial({ ...clear, defines: { ...defines, GLOSS: PLASTIC_GLOSS }, side: FrontSide }), 4]
			);
			mesh.visible = false;
		}
		for (const [material, order] of layers) {
			const copy = new Mesh(mesh.geometry, material);
			copy.renderOrder = order;
			copy.position.copy(mesh.position);
			copy.quaternion.copy(mesh.quaternion);
			copy.scale.copy(mesh.scale);
			// El shader mueve los vértices: los límites de la malla no aplican.
			copy.frustumCulled = false;
			mesh.parent?.add(copy);
			materials.push(material);
		}
	}
	const pivot = new Group();
	pivot.add(gltf.scene);
	const scene = new Scene();
	scene.add(pivot);
	const backdrop = new Mesh(
		new PlaneGeometry(2, 2),
		new ShaderMaterial({
			vertexShader: backdropVertexShader,
			fragmentShader: backdropFragmentShader,
			uniforms,
			depthTest: false,
			depthWrite: false,
		})
	);
	backdrop.renderOrder = -1;
	backdrop.frustumCulled = false;
	scene.add(backdrop);
	materials.push(backdrop.material);

	const camera = new PerspectiveCamera(30, 1, 0.1, 100);
	const distance = (sphere.radius / Math.sin((camera.fov * Math.PI) / 360)) * (0.9 / zoom);
	camera.near = distance / 10;
	camera.far = distance * 3;

	// Encuadre: centra lo que el modelo ocupa en pantalla durante una vuelta
	// completa con esa inclinación (la perspectiva agranda lo más cercano) y aleja
	// la cámara solo si se saldría del visor, a lo alto o a lo ancho.
	const rings = [
		...new Map(
			points.map((point) => {
				const ring = {
					y: point.y - sphere.center.y,
					radius: Math.hypot(point.x - axis.x, point.z - axis.y),
				};
				return [`${ring.y.toFixed(3)},${ring.radius.toFixed(3)}`, ring];
			})
		).values(),
	];
	const maxHeight = Math.tan((camera.fov * Math.PI) / 360) * MAX_FILL;
	const frameModel = (angle: number) => {
		const sin = Math.sin(angle);
		const cos = Math.cos(angle);
		let away = distance;
		let shift = 0;
		for (let pass = 0; pass < 4; pass++) {
			let low = Infinity;
			let high = -Infinity;
			let side = 0;
			for (const { y, radius } of rings) {
				side = Math.max(side, radius / Math.sqrt((away - y * sin) ** 2 - (radius * cos) ** 2));
				for (const z of [-radius, radius]) {
					const height = (y * cos - z * sin - shift) / (away - y * sin - z * cos);
					low = Math.min(low, height);
					high = Math.max(high, height);
				}
			}
			shift += ((low + high) / 2) * away;
			away *= Math.max(1, (high - low) / 2 / maxHeight, side / (maxHeight * camera.aspect));
		}
		return { away, shift };
	};

	// Las piezas de la animación llegan después de medir el modelo: no cambian el
	// encuadre. Tampoco dan sombra ni reflejo.
	const animation = createAnimation?.({
		root: gltf.scene,
		camera,
		sweep: uniforms.uSweep.value,
		part: (name) => {
			const part = gltf.scene.getObjectByName(name);
			if (!part) throw new Error(`Al modelo le falta la parte "${name}".`);
			return part;
		},
		tint: (color, part) => {
			const inside = (mesh: Mesh) => {
				for (let node: Object3D | null = mesh; node; node = node.parent) if (node.name === part) return true;
				return !part;
			};
			const found = tints.find(({ mesh, name }) => name === color && inside(mesh));
			if (!found) throw new Error(`Al modelo le falta el color ${color} en "${part ?? "todo"}".`);
			return found.color;
		},
		addPart: (geometry) => {
			const tint = new Vector3(1, 1, 1);
			const material = new ShaderMaterial({
				vertexShader,
				fragmentShader,
				uniforms: { ...uniforms, uAmbient: { value: 1 }, uColor: { value: tint } },
			});
			const mesh = new Mesh(geometry, material);
			materials.push(material);
			gltf.scene.add(mesh);
			return { mesh, tint };
		},
	});

	let spin = view.spin;
	let tilt = view.tilt;
	let speed = 1;
	let moved = false;
	let homing: { at: number; spin: number; tilt: number; toSpin: number } | null = null;
	let active = false;
	let dragging = false;
	let frame = 0;
	let last = 0;
	let pointer = { x: 0, y: 0 };

	const draw = () => {
		pivot.rotation.y = spin;
		// Con "reducir movimiento" el grano se queda fijo.
		if (autoRotate) uniforms.uSeed.value = Math.floor(last / GRAIN_MS) % 997;
		const { away, shift } = frameModel(tilt);
		const sin = Math.sin(tilt);
		const cos = Math.cos(tilt);
		camera.position.set(0, sin * away + cos * shift, cos * away - sin * shift);
		camera.lookAt(0, cos * shift, -sin * shift);
		renderer.render(scene, camera);
	};

	const loop = (now: number) => {
		frame = requestAnimationFrame(loop);
		const elapsed = now - last;
		if (elapsed < FRAME_MS - 2) return;
		last = now;
		if (homing && now >= homing.at) {
			const t = Math.min((now - homing.at) / RETURN_MS, 1);
			const eased = t * t * (3 - 2 * t);
			spin = homing.spin + (homing.toSpin - homing.spin) * eased;
			tilt = homing.tilt + (view.tilt - homing.tilt) * eased;
			if (t === 1) homing = null;
		} else if (autoRotate && !dragging && !homing && !moved) {
			speed = Math.min(1, speed + elapsed / SPIN_UP_MS);
			spin += (Math.min(elapsed, 100) / 1000) * SPIN_PER_SECOND * speed;
		}
		animation?.update(Math.min(elapsed, 100));
		// El grano se mueve aunque el modelo esté quieto.
		if (autoRotate || dragging) draw();
	};

	const resize = () => {
		const { clientWidth, clientHeight } = canvas;
		if (!clientWidth || !clientHeight) return;
		const width = Math.round((INTERNAL_HEIGHT * clientWidth) / clientHeight);
		renderer.setSize(width, INTERNAL_HEIGHT, false);
		grid.set(width / 4, INTERNAL_HEIGHT / 4);
		camera.aspect = width / INTERNAL_HEIGHT;
		camera.updateProjectionMatrix();
		draw();
	};

	const onEnter = (event: PointerEvent) => {
		if (event.pointerType === "mouse") animation?.onEnter?.();
	};
	const onDown = (event: PointerEvent) => {
		dragging = true;
		homing = null;
		pointer = { x: event.clientX, y: event.clientY };
		canvas.setPointerCapture(event.pointerId);
	};
	const onMove = (event: PointerEvent) => {
		if (!dragging) return;
		moved = true;
		spin += (event.clientX - pointer.x) * DRAG_SPEED;
		tilt = Math.min(MAX_TILT, Math.max(MIN_TILT, tilt + (event.clientY - pointer.y) * DRAG_SPEED));
		pointer = { x: event.clientX, y: event.clientY };
	};
	const onUp = () => {
		dragging = false;
		speed = 0;
		draw();
	};
	// Mientras el puntero siga dentro se respeta la vista elegida, sin giro.
	// Al salir del visor, si la persona movió el modelo, la cámara regresa a su
	// posición inicial por el camino más corto. Durante un arrastre el puntero
	// está capturado, así que esto ocurre hasta que se suelta. En pantallas
	// táctiles "salir" es levantar el dedo: se espera un momento antes de volver.
	const onLeave = (event: PointerEvent) => {
		if (!moved || dragging) return;
		moved = false;
		speed = 0;
		const turns = Math.round((spin - view.spin) / (Math.PI * 2));
		const toSpin = view.spin + turns * Math.PI * 2;
		if (!autoRotate) {
			// Con "reducir movimiento" se regresa sin animación.
			spin = toSpin;
			tilt = view.tilt;
			draw();
			return;
		}
		const wait = event.pointerType === "mouse" ? 0 : TOUCH_WAIT_MS;
		homing = { at: performance.now() + wait, spin, tilt, toSpin };
	};

	canvas.addEventListener("pointerenter", onEnter);
	canvas.addEventListener("pointerdown", onDown);
	canvas.addEventListener("pointermove", onMove);
	canvas.addEventListener("pointerup", onUp);
	canvas.addEventListener("pointercancel", onUp);
	canvas.addEventListener("pointerleave", onLeave);
	const resizeObserver = new ResizeObserver(resize);
	resizeObserver.observe(canvas);
	resize();

	const setActive = (next: boolean) => {
		if (next === active) return;
		active = next;
		cancelAnimationFrame(frame);
		if (active) {
			last = performance.now();
			frame = requestAnimationFrame(loop);
		}
	};

	return {
		setActive,
		dispose: () => {
			setActive(false);
			resizeObserver.disconnect();
			canvas.removeEventListener("pointerenter", onEnter);
			canvas.removeEventListener("pointerdown", onDown);
			canvas.removeEventListener("pointermove", onMove);
			canvas.removeEventListener("pointerup", onUp);
			canvas.removeEventListener("pointercancel", onUp);
			canvas.removeEventListener("pointerleave", onLeave);
			gltf.scene.traverse((node) => {
				if (node instanceof Mesh) node.geometry.dispose();
			});
			backdrop.geometry.dispose();
			materials.forEach((material) => material.dispose());
			uniforms.uMap.value?.dispose();
			renderer.dispose();
			// El navegador limita cuántos visores puede haber a la vez: al salir de la
			// página se libera este de inmediato. Si el canvas sigue ahí, se va a reusar.
			if (!canvas.isConnected) renderer.forceContextLoss();
		},
	};
};
