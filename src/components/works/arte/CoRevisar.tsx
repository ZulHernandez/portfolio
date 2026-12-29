import { useState } from "react";
import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoIcon from "../io/CoIcon";
import CoSeparador from "../io/CoSeparador";

import piece from "../../../assets/imgs/works/arte/pieza-revision.webp";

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

// Qué advierte cada marca y dónde va, junto a su detalle en la pieza (porcentajes),
// en el orden de `arte.qa.flags`.
const FLAGS = [
	{ icon: "contrast", at: [33, 75] },
	{ icon: "drive_file_rename_outline", at: [6, -3.4] },
	{ icon: "crop", at: [69, 34] },
	{ icon: "palette", at: [94, -3.4] },
	{ icon: "translate", at: [90, 13.5] },
];
// Lo que también revisa y no aparece en esta pieza, en el orden de `arte.qa.others`.
const OTHER_ICONS = ["crop_free", "eyeglasses", "spellcheck"];

const CoRevisar = () => {
	const { t } = useTranslation();
	const [flag, setFlag] = useState(0);
	const steps = t("arte.qa.steps", { returnObjects: true }) as { label: string; description: string }[];
	const flags = t("arte.qa.flags", { returnObjects: true }) as { title: string; example: string; protects: string }[];
	const others = t("arte.qa.others", { returnObjects: true }) as { title: string; example: string }[];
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
					<img src={piece} alt={t("arte.qa.pieceAlt")} width={1000} height={1402} loading="lazy" />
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
			<h4 className="arte-others-title">{t("arte.qa.othersTitle")}</h4>
			<ul className="arte-features">
				{others.map(({ title, example }, index) => (
					<li key={title}>
						<CoIcon name={OTHER_ICONS[index]} size="3.6rem" />
						<span>
							{title}
							<small>{example}</small>
						</span>
					</li>
				))}
			</ul>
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
