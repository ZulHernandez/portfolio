import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoSeparador from "../io/CoSeparador";

import arrow from "../../../assets/imgs/vectores/arrow_outward.svg";

const RADIUS = 40;
const AROUND = 2 * Math.PI * RADIUS;

// Un reloj cuya carátula se llena hasta el porcentaje, con la manecilla en la orilla.
const Clock = ({ percent, label, now = false }: { percent: number; label: string; now?: boolean }) => (
	<div className={`arte-clock${now ? " is-now" : ""}`} style={{ "--percent": percent } as CSSProperties}>
		<svg viewBox="0 0 200 200" aria-hidden="true">
			<circle className="arte-clock__face" cx="100" cy="100" r="94" />
			<circle
				className="arte-clock__fill"
				cx="100"
				cy="100"
				r={RADIUS}
				strokeDasharray={`${(percent / 100) * AROUND} ${AROUND}`}
				transform="rotate(-90 100 100)"
			/>
			{Array.from({ length: 12 }, (_, i) => (
				<line key={i} x1="100" y1="12" x2="100" y2={i % 3 ? 18 : 24} transform={`rotate(${i * 30} 100 100)`} />
			))}
			<line className="arte-clock__hand" x1="100" y1="100" x2="100" y2="34" />
			<line
				className="arte-clock__hand"
				x1="100"
				y1="100"
				x2="100"
				y2="24"
				transform={`rotate(${percent * 3.6} 100 100)`}
			/>
			<circle className="arte-clock__pin" cx="100" cy="100" r="5" />
		</svg>
		<strong>{percent}%</strong>
		<span>{label}</span>
	</div>
);

const CoResultado = () => {
	const { t } = useTranslation();

	return (
		<div id={t("arte.anchors.result.id")} className="container-fluid">
			<CoSeparador />
			<CoTitle titles={t("arte.result.title")} />
			<span className="text-normal">{t("arte.result.body")}</span>
			<h3 className="io-subtitle">{t("arte.result.chartTitle")}</h3>
			<div className="arte-clocks">
				<Clock percent={28} label={t("arte.result.before")} />
				<img src={arrow} alt="" />
				<Clock percent={65} label={t("arte.result.now")} now />
			</div>
			<small className="topito-note">{t("arte.result.note")}</small>
		</div>
	);
};

export default CoResultado;
