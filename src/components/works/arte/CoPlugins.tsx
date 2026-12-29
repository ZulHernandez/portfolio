import { useState } from "react";
import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoIcon from "../io/CoIcon";
import CoSeparador from "../io/CoSeparador";
import { BRANDS } from "../io/brands";

// Precios de ejemplo. Los imanes se quedan en español en los dos idiomas: son
// para las tiendas, y lo que cambia es cómo se dice «graduación» en cada país.
const COUNTRIES = {
	mx: { word: "graduación", prices: [["$1,990", "$2,490"], ["$2,190", "$2,690"], ["$2,590", "$3,090"]] },
	co: { word: "fórmula", prices: [["$389.000", "$489.000"], ["$429.000", "$529.000"], ["$509.000", "$609.000"]] },
	cl: { word: "receta", prices: [["$89.000", "$109.000"], ["$99.000", "$119.000"], ["$119.000", "$139.000"]] },
};
type Country = keyof typeof COUNTRIES;
const COUNTRY_SLUGS = Object.keys(COUNTRIES) as Country[];
const MODELS = ["Ágata", "Billie", "Rivera"];
const SHEET_ROWS = 12;

const Magnet = ({ country, row }: { country: Country; row: number }) => {
	const { word, prices } = COUNTRIES[country];
	const [plain, graded] = prices[row];
	return (
		<div className="arte-magnet" lang="es">
			<div>
				<strong>{MODELS[row]}</strong>
				<span>Talla: S - M - L</span>
			</div>
			<p>
				<span>
					Desde <b>{plain}</b> sin {word}
				</span>
				<span>
					Desde <b>{graded}</b> con {word} monofocal
				</span>
			</p>
		</div>
	);
};

const [rivera, billie] = BRANDS.bf.products;
const FRAMES = [
	{ photo: billie.photo, color: "#ffd98a", text: "Míralos" },
	{ photo: rivera.photo, color: "#ffb8a3", text: "Pruébatelos" },
	{ photo: billie.photo, color: "#a9d6c9", text: "Estrénalos" },
];

const Frame = ({ index }: { index: number }) => (
	<div className="arte-frame" style={{ backgroundColor: FRAMES[index].color }} lang="es">
		<strong>{FRAMES[index].text}</strong>
		<img src={FRAMES[index].photo} alt="" />
	</div>
);

const CoPlugins = () => {
	const { t } = useTranslation();
	const [country, setCountry] = useState<Country>("mx");
	const formats = ["GIF", "WebP", "Video"];

	return (
		<div id={t("arte.anchors.plugins.id")} className="container-fluid">
			<CoSeparador />
			<CoTitle titles={t("arte.plugins.title")} />
			<h3 className="arte-plugin-title">{t("arte.plugins.magnets.title")}</h3>
			<span className="text-normal">{t("arte.plugins.magnets.body")}</span>
			<div className="activa-tab-switcher" role="group" aria-label={t("arte.plugins.magnets.tabsLabel")}>
				{COUNTRY_SLUGS.map((slug) => (
					<button
						key={slug}
						type="button"
						className={`activa-tab-switcher__pill${country === slug ? " is-active" : ""}`}
						onClick={() => setCountry(slug)}
						aria-pressed={country === slug}
					>
						<span>{t(`arte.plugins.magnets.tabs.${slug}`)}</span>
					</button>
				))}
			</div>
			<div className="arte-flow">
				<figure>
					<table className="arte-sheet">
						<thead>
							<tr>
								<th>{t("arte.plugins.magnets.columns.model")}</th>
								<th>{t("arte.plugins.magnets.columns.from")}</th>
								<th>{t("arte.plugins.magnets.columns.graded")}</th>
							</tr>
						</thead>
						<tbody>
							{MODELS.map((model, row) => (
								<tr key={model}>
									<td>{model}</td>
									{COUNTRIES[country].prices[row].map((price) => (
										<td key={price}>{price}</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
					<figcaption>{t("arte.plugins.magnets.steps.sheet")}</figcaption>
				</figure>
				<div className="io-connector" aria-hidden="true" />
				<figure className="is-wide">
					<div className="arte-magnets">
						{MODELS.map((model, row) => (
							<Magnet key={model} country={country} row={row} />
						))}
					</div>
					<figcaption>{t("arte.plugins.magnets.steps.magnets")}</figcaption>
				</figure>
				<div className="io-connector" aria-hidden="true" />
				<figure className="is-paper">
					<div className="arte-paper" aria-hidden="true">
						{Array.from({ length: SHEET_ROWS * 2 }, (_, index) => (
							<i key={index} />
						))}
					</div>
					<figcaption>{t("arte.plugins.magnets.steps.print")}</figcaption>
				</figure>
			</div>
			<small className="topito-note">{t("arte.plugins.magnets.note")}</small>

			<h3 className="arte-plugin-title">{t("arte.plugins.gif.title")}</h3>
			<span className="text-normal">{t("arte.plugins.gif.body")}</span>
			<div className="arte-gif">
				<div className="arte-gif__frames">
					{FRAMES.map(({ text }, index) => (
						<figure key={text}>
							<figcaption>{t("arte.plugins.gif.frame", { number: index + 1 })}</figcaption>
							<Frame index={index} />
						</figure>
					))}
				</div>
				<div className="io-connector" aria-hidden="true" />
				<figure className="arte-gif__result">
					<figcaption>
						{formats.map((format) => (
							<b key={format}>{format}</b>
						))}
					</figcaption>
					<div role="img" aria-label={t("arte.plugins.gif.alt")}>
						{FRAMES.map(({ text }, index) => (
							<Frame key={text} index={index} />
						))}
					</div>
				</figure>
			</div>
			<ul className="arte-features">
				{(t("arte.plugins.gif.features", { returnObjects: true }) as string[]).map((feature, index) => (
					<li key={feature}>
						<CoIcon name={["animation", "photo_library", "tune"][index]} size="3.6rem" />
						<span>{feature}</span>
					</li>
				))}
			</ul>
		</div>
	);
};

export default CoPlugins;
