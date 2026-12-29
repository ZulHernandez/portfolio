import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoIcon from "../io/CoIcon";
import CoSeparador from "../io/CoSeparador";

// Resumen semanal de Topito del 28 de diciembre de 2026: 4,697 textos de
// Ben & Frank y 797 de Bombavista.
const TOTAL = 5494;
const PICKED = 12;
const COLUMNS = 134;
const ROWS = Math.ceil(TOTAL / COLUMNS);
const STEP_ICONS = ["chat", "travel_explore", "rule", "draw", "spellcheck", "thumb_up"];

const dot = (index: number, radius: number) => {
	const x = Math.floor(index / ROWS) + 0.5;
	const y = (index % ROWS) + 0.5;
	return `M${x - radius} ${y}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0-${radius * 2} 0`;
};
const LIBRARY = Array.from({ length: TOTAL }, (_, index) => dot(index, 0.34)).join("");

/** Doce puntos repartidos: uno en cada franja del ancho, distintos en cada pedido. */
const pick = (request: number) =>
	Array.from({ length: PICKED }, (_, index) => {
		const noise = Math.abs(Math.sin((index + 1) * 12.9898 + request * 78.233) * 43758.5453) % 1;
		const column = Math.floor(((index + 0.5) / PICKED) * COLUMNS);
		return column * ROWS + 2 + Math.floor(noise * (ROWS - 4));
	});

const CoAprender = () => {
	const { t } = useTranslation();
	const [request, setRequest] = useState(0);
	const picked = useMemo(() => pick(request), [request]);
	const steps = t("topito.learning.steps", { returnObjects: true }) as { label: string; description: string }[];

	return (
		<div id={t("topito.anchors.learning.id")} className="container-fluid">
			<CoSeparador />
			<CoTitle titles={t("topito.learning.title")} />
			<span className="text-normal">{t("topito.learning.body")}</span>
			<div className="topito-library">
				<svg viewBox={`-1 -1 ${COLUMNS + 2} ${ROWS + 2}`} role="img" aria-label={t("topito.learning.dotsAlt")}>
					<path className="topito-library__all" d={LIBRARY} />
					{picked.map((index, order) => (
						<path
							key={`${request}-${index}`}
							className="topito-library__picked"
							style={{ animationDelay: `${order * 60}ms` }}
							d={dot(index, 1.3)}
						/>
					))}
				</svg>
				<div className="topito-library__legend">
					<div>
						<strong>{TOTAL.toLocaleString("en-US")}</strong>
						<span>{t("topito.learning.total")}</span>
					</div>
					<div className="is-picked">
						<strong>{PICKED}</strong>
						<span>{t("topito.learning.picked")}</span>
					</div>
					<button type="button" className="topito-again" onClick={() => setRequest(request + 1)}>
						<CoIcon name="autorenew" size="2rem" />
						<span>{t("topito.learning.again")}</span>
					</button>
				</div>
			</div>
			<ol className="topito-steps">
				{steps.map(({ label, description }, index) => (
					<li key={label}>
						<CoIcon name={STEP_ICONS[index]} size="4.8rem" />
						<h4>{label}</h4>
						<span>{description}</span>
					</li>
				))}
			</ol>
			<span className="text-normal">{t("topito.learning.daily")}</span>
		</div>
	);
};

export default CoAprender;
