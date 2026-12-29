import { useEffect, useRef, useState } from "react";
import type { WorkModel } from "../../types";

interface CoModelViewerProps {
	model: WorkModel;
	/** Imagen que se ve mientras carga el modelo y si no hay WebGL. */
	poster: string;
	label: string;
}

// Visor 3D con estética PS1. three.js y el modelo se descargan solo cuando la
// tarjeta se acerca a la pantalla (ver utils/ps1Scene.ts), y el dibujado se
// pausa cuando sale de ella. Hasta que el primer cuadro está listo, o si algo
// falla, se queda visible el póster.
const CoModelViewer = ({ model, poster, label }: CoModelViewerProps) => {
	const hostRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const [ready, setReady] = useState(false);

	useEffect(() => {
		const host = hostRef.current;
		const canvas = canvasRef.current;
		if (!host || !canvas) return;

		let cancelled = false;
		let started = false;
		let visible = false;
		let scene: import("../../utils/ps1Scene").Ps1Scene | null = null;

		const start = async () => {
			started = true;
			try {
				const { createPs1Scene } = await import("../../utils/ps1Scene");
				if (cancelled) return;
				const created = await createPs1Scene(canvas, {
					...model,
					autoRotate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
				});
				if (cancelled) {
					created.dispose();
					return;
				}
				scene = created;
				scene.setActive(visible);
				setReady(true);
			} catch (error) {
				console.warn("No se pudo cargar el modelo 3D; se muestra la imagen.", error);
			}
		};

		const observer = new IntersectionObserver(
			([entry]) => {
				visible = entry.isIntersecting;
				if (visible && !started) void start();
				scene?.setActive(visible);
			},
			{ rootMargin: "200px" }
		);
		observer.observe(host);

		return () => {
			cancelled = true;
			observer.disconnect();
			scene?.dispose();
			setReady(false);
		};
	}, [model]);

	return (
		<div ref={hostRef} className="model-viewer" style={{ background: model.background }}>
			<img src={poster} alt={ready ? "" : label} loading="lazy" className="model-viewer__poster" hidden={ready} />
			<canvas
				ref={canvasRef}
				className="model-viewer__canvas"
				role="img"
				aria-label={label}
				aria-hidden={!ready}
				style={{ opacity: ready ? 1 : 0 }}
			/>
		</div>
	);
};

export default CoModelViewer;
