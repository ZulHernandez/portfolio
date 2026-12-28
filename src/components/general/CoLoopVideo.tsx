import { useEffect, useRef } from "react";

interface CoLoopVideoProps {
	src: string;
	poster: string;
	label: string;
	id?: string;
	className?: string;
}

// Reemplazo de los GIF animados: un MP4 en bucle y sin sonido. Con
// preload="none" solo se descarga el póster; el video se baja y se reproduce
// cuando entra en pantalla, y se pausa al salir. Si la persona pidió menos
// movimiento en su sistema, no arranca solo y se muestran los controles.
const CoLoopVideo = ({ src, poster, label, id, className }: CoLoopVideoProps) => {
	const videoRef = useRef<HTMLVideoElement>(null);

	useEffect(() => {
		const video = videoRef.current;
		if (!video) return;

		if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
			video.controls = true;
			return;
		}

		const observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting) {
				// play() se rechaza si se pausa antes de cargar o si el navegador
				// bloquea el autoplay; en ambos casos se queda el póster.
				video.play().catch(() => {});
			} else {
				video.pause();
			}
		});
		observer.observe(video);
		return () => observer.disconnect();
	}, []);

	return (
		<video
			ref={videoRef}
			id={id}
			className={className}
			src={src}
			poster={poster}
			aria-label={label}
			preload="none"
			loop
			muted
			playsInline
			disablePictureInPicture
		/>
	);
};

export default CoLoopVideo;
