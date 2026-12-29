import { useTranslation } from "react-i18next";

import styleLib from "../../../assets/imgs/works/glue/styleLib.svg";
import varLib from "../../../assets/imgs/works/glue/varLib.webp";

// Antes y después de pasar a variables, en la misma unidad por fila (kits,
// minutos y semanas) para que las barras estén a escala entre sí.
const METRICS = [
	{ key: "layouting", before: 6, after: 2 },
	{ key: "brandRegistry", before: 120, after: 30 },
	{ key: "designAtoms", before: 10, after: 2 },
];

const CoMejoras = () => {
	const { t } = useTranslation();

	return (
		<div className="compare">
			<div className="compare__legend">
				<span>
					<img loading="lazy" src={styleLib} alt="" />
					{t("glue.tech.styleLib.label")}
				</span>
				<span className="is-after">
					<img loading="lazy" src={varLib} alt="" />
					{t("glue.tech.varLib.label")}
				</span>
			</div>
			{METRICS.map(({ key, before, after }) => (
				<div className="compare__row" key={key}>
					<div className="compare__title">
						<h4>{t(`glue.tech.styleLib.${key}.title`)}</h4>
						<span>{t(`glue.tech.styleLib.${key}.desc`)}</span>
					</div>
					<div className="compare__bars">
						<div className="compare__bar">
							<i style={{ width: "100%" }} />
							<strong>{t(`glue.tech.styleLib.${key}.value`)}</strong>
						</div>
						<div className="compare__bar is-after">
							<i style={{ width: `${(after / before) * 100}%` }} />
							<strong>{t(`glue.tech.varLib.${key}.value`)}</strong>
						</div>
					</div>
					<strong className="compare__delta">−{Math.round(100 - (after / before) * 100)}%</strong>
				</div>
			))}
		</div>
	);
};

export default CoMejoras;
