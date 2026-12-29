import { useState } from "react";
import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoIcon from "../io/CoIcon";
import CoSeparador from "../io/CoSeparador";
import { BRANDS } from "../io/brands";

const STEP_ICONS = ["chat", "download", "straighten", "image_search", "traffic", "compare_arrows"];

// Reportes publicados del 18 de noviembre al 29 de diciembre de 2026.
const REVIEWS = { red: 95, yellow: 282, green: 108 };
const TOTAL = 485;
const COLUMNS = 97;
const ROWS = TOTAL / COLUMNS;

const dots = (from: number, count: number) =>
	Array.from({ length: count }, (_, i) => {
		const [x, y] = [Math.floor((from + i) / ROWS), (from + i) % ROWS];
		return `M${x + 0.14} ${y + 0.5}a.36 .36 0 1 0 .72 0a.36 .36 0 1 0-.72 0`;
	}).join("");

// Qué advierte cada marca y dónde va sobre la pieza (porcentajes), en el orden de
// `arte.qa.flags`, del más frecuente al menos.
const FLAGS = [
	{ icon: "contrast", at: [12, 63] },
	{ icon: "drive_file_rename_outline", at: [6, -3.4] },
	{ icon: "crop_free", at: [88, 90] },
	{ icon: "eyeglasses", at: [68, 67.5] },
	{ icon: "spellcheck", at: [88, 32] },
	{ icon: "crop", at: [88, 12] },
	{ icon: "palette", at: [94, -3.4] },
	{ icon: "translate", at: [12, 26] },
];

const CoRevisar = () => {
	const { t } = useTranslation();
	const [flag, setFlag] = useState(0);
	const steps = t("arte.qa.steps", { returnObjects: true }) as { label: string; description: string }[];
	const flags = t("arte.qa.flags", { returnObjects: true }) as { title: string; example: string; protects: string }[];
	const levels = t("arte.qa.levels", { returnObjects: true }) as Record<keyof typeof REVIEWS, string>;

	return (
		<div id={t("arte.anchors.qa.id")} className="container-fluid">
			<CoSeparador />
			<CoTitle titles={t("arte.qa.title")} />
			<span className="text-normal">{t("arte.qa.body")}</span>
			<ol className="topito-steps">
				{steps.map(({ label, description }, index) => (
					<li key={label}>
						<CoIcon name={STEP_ICONS[index]} size="4.8rem" />
						<h4>{label}</h4>
						<span>{description}</span>
					</li>
				))}
			</ol>
			<h3 className="io-subtitle">{t("arte.qa.flagsTitle")}</h3>
			<div className="arte-qa">
				<div className="arte-qa__piece">
					<p className="arte-qa__file" lang="es">
						<span>arte_final_ok3.jpg</span>
						<span>CMYK</span>
					</p>
					<div className="arte-story" lang="es" aria-hidden="true">
						<img className="arte-story__logo" src={BRANDS.bf.logo} alt="" />
						<strong>
							Gafas nuevas
							<br />
							desde $1990
						</strong>
						<b className="arte-story__badge">-20%</b>
						<img className="arte-story__photo" src={BRANDS.bf.products[1].photo} alt="" />
						<em>Agata</em>
						<small>Cacao claro</small>
						<p>Solo esta semana en tu Templo</p>
						<div className="arte-story__ui">
							<span>Enviar mensaje</span>
							<CoIcon name="favorite" size="2.2rem" />
						</div>
					</div>
					{flags.map(({ title }, index) => (
						<button
							key={title}
							type="button"
							className={`arte-qa__mark${flag === index ? " is-active" : ""}`}
							style={{ left: `${FLAGS[index].at[0]}%`, top: `${FLAGS[index].at[1]}%` }}
							onClick={() => setFlag(index)}
							aria-pressed={flag === index}
							aria-label={title}
						>
							{index + 1}
						</button>
					))}
				</div>
				<div className="arte-qa__detail">
					<div aria-live="polite" key={flag}>
						<CoIcon name={FLAGS[flag].icon} size="7rem" />
						<h3>{flags[flag].title}</h3>
						<dl>
							<dt>{t("arte.qa.exampleLabel")}</dt>
							<dd>{flags[flag].example}</dd>
							<dt>{t("arte.qa.protectsLabel")}</dt>
							<dd>{flags[flag].protects}</dd>
						</dl>
					</div>
					<ol>
						{flags.map(({ title }, index) => (
							<li key={title}>
								<button type="button" className={flag === index ? "is-active" : ""} onClick={() => setFlag(index)}>
									<b>{index + 1}</b>
									{title}
								</button>
							</li>
						))}
					</ol>
				</div>
			</div>
			<small className="topito-note">{t("arte.qa.pieceNote")}</small>
			<div className="arte-reviews">
				<div className="topito-big">
					<strong>{t("arte.qa.value")}</strong>
					<span>{t("arte.qa.valueDesc")}</span>
				</div>
				<svg viewBox={`0 0 ${COLUMNS} ${ROWS}`} role="img" aria-label={t("arte.qa.dotsAlt")}>
					<path className="is-red" d={dots(0, REVIEWS.red)} />
					<path className="is-yellow" d={dots(REVIEWS.red, REVIEWS.yellow)} />
					<path className="is-green" d={dots(REVIEWS.red + REVIEWS.yellow, REVIEWS.green)} />
				</svg>
				<ul>
					{(Object.keys(REVIEWS) as (keyof typeof REVIEWS)[]).map((level) => (
						<li key={level} className={`is-${level}`}>
							<strong>{REVIEWS[level]}</strong>
							<span>{levels[level]}</span>
						</li>
					))}
				</ul>
			</div>
			<span className="text-normal">{t("arte.qa.caution")}</span>
			<span className="text-normal">{t("arte.qa.anecdote")}</span>
		</div>
	);
};

export default CoRevisar;
