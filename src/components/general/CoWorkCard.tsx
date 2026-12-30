import { useRef, type MouseEvent, type PointerEvent } from "react";
import CoBtn from "./CoBtn";
import CoModelViewer from "./CoModelViewer";
import { useTranslation } from "react-i18next";
import useIsMobile from "../context/useIsMobile";
import type { TrabajoItem } from "../../types";

interface CoWorkCardProps {
	trabajo: TrabajoItem;
	index: number;
	activeTag?: string;
}

// Dos tarjetas por fila: cada una descuenta la mitad del espacio entre ellas
// (1.5rem) y su propio relleno (5rem), para terminar justo donde la de fila completa.
const HALF_WIDTH = "calc(50% - 6.5rem)";

// Movimiento en px a partir del cual un clic sobre el modelo 3D es un arrastre.
const DRAG_PX = 5;

// Tarjeta de un trabajo destacado, compartida entre Home (CoTrabajos) y
// Works (CoTrabajos). Antes vivía duplicada casi al 100% en ambos archivos.
// El contenido bilingüe ya viene resuelto al idioma activo en `trabajo`
// (ver public/data/works.json y utils/worksData.ts#toTrabajoItem); aquí solo
// quedan los textos puramente de interfaz (aria-label del botón).
const CoWorkCard = ({ trabajo, index, activeTag }: CoWorkCardProps) => {
	const { t } = useTranslation();
	const { title, tags } = trabajo;
	const isMobile = useIsMobile();
	const isFullRow = !isMobile && index % 3 === 0;
	const mediaWidth = isFullRow ? "40%" : "100%";
	const pressedAt = useRef({ x: 0, y: 0 });

	// El enlace de la flecha cubre toda la tarjeta (ver .work-card en _base.scss),
	// menos el modelo 3D, que queda encima para poder girarlo. Un clic sin
	// arrastre sobre el modelo se le pasa a ese mismo enlace.
	const onModelDown = ({ clientX, clientY }: PointerEvent) => {
		pressedAt.current = { x: clientX, y: clientY };
	};
	const onModelClick = (event: MouseEvent) => {
		const { x, y } = pressedAt.current;
		if (Math.hypot(event.clientX - x, event.clientY - y) > DRAG_PX) return;
		event.currentTarget
			.closest(".work-card")
			?.querySelector("a")
			?.dispatchEvent(new window.MouseEvent("click", event.nativeEvent));
	};

	return (
		<div
			className="work-card"
			style={{
				flexDirection: isFullRow ? "row" : "column",
				width:
					isMobile
						? "calc(100% - 5rem)"
						: isFullRow
						? "100%"
						: HALF_WIDTH,
			}}
		>
			{trabajo.model ? (
				<div
					className="model-cover"
					style={{ width: mediaWidth }}
					onPointerDown={onModelDown}
					onClick={onModelClick}
				>
					<CoModelViewer
						model={trabajo.model}
						poster={trabajo.cover}
						label={title}
					/>
				</div>
			) : (
				<>
					<img
						loading="lazy"
						className="img-cover"
						src={trabajo.cover}
						alt={title}
						style={{
							width: mediaWidth,
						}}
					/>
					<video
						className="gif-cover"
						src={trabajo.covergif}
						autoPlay
						loop
						muted
						playsInline
						controls={false}
						disablePictureInPicture
						disableRemotePlayback
						controlsList="nodownload"
						poster={trabajo.cover}
						style={{
							width: mediaWidth,
							borderRadius: "8px",
							objectFit: "cover",
						}}
					/>
				</>
			)}
			<div className="work-card__body">
				<div className="work-card__body-info">
					<div className="work-card__body-info-tags">
						{tags.map((tag, tagIndex) => (
							<span
								key={tagIndex}
								style={
									activeTag
										? { backgroundColor: tag == activeTag ? "#ff2079" : "#333333" }
										: undefined
								}
							>
								{tag}
							</span>
						))}
					</div>
					<br />
					<div className="work-card__body-info-head">
						<h3>{title}</h3>
						<span className="text-normal">{trabajo.description}</span>
					</div>
				</div>
				<div className="work-card__body-foot">
					<div className="info">
						<span className="info-date">{trabajo.dateLabel}</span>
						<div className="info__comp">
							<div className="info__comp-imgs">
								{trabajo.logo.map((logo, logoIndex) => (
									<img loading="lazy" key={logoIndex} src={logo} alt={trabajo.company} />
								))}
							</div>
							<span className="text-normal">{trabajo.company}</span>
						</div>
					</div>
					{trabajo.link ? (
						<CoBtn
							type="primary"
							link={`/works/${trabajo.link}`}
							ariaLabel={t("works.viewCaseStudyAlt", { title })}
						/>
					) : null}
				</div>
			</div>
		</div>
	);
};

export default CoWorkCard;
