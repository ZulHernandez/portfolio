import { useState } from "react";
import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoIcon from "../io/CoIcon";
import CoSeparador from "../io/CoSeparador";

import magnetsShot from "../../../assets/imgs/works/arte/plugin-imanes.webp";
import gifFramesShot from "../../../assets/imgs/works/arte/plugin-gif-frames.webp";
import gifPreviewShot from "../../../assets/imgs/works/arte/plugin-gif-previa.webp";
import holidays from "../../../assets/imgs/works/arte/frame-navidad.webp";
import frutilentes from "../../../assets/imgs/works/arte/frame-frutilentes.webp";
import bombatoppings from "../../../assets/imgs/works/arte/frame-bombatoppings.webp";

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

const FRAMES = [holidays, frutilentes, bombatoppings];

// Captura del plugin dentro de una ventana flotante como las de Figma.
const PluginWindow = ({ name, shot, alt, size }: { name: string; shot: string; alt: string; size: [number, number] }) => (
	<div className="arte-window">
		<p aria-hidden="true">
			<b>{name}</b>
			<svg viewBox="0 0 12 12">
				<path d="M2 2l8 8M10 2l-8 8" />
			</svg>
		</p>
		<img src={shot} alt={alt} width={size[0]} height={size[1]} loading="lazy" />
	</div>
);

const CoPlugins = () => {
	const { t } = useTranslation();
	const [country, setCountry] = useState<Country>("mx");
	const formats = ["GIF", "WebP", "Video"];
	const frameAlts = t("arte.plugins.gif.frameAlts", { returnObjects: true }) as string[];

	return (
		<div id={t("arte.anchors.plugins.id")} className="container-fluid">
			<CoSeparador />
			<CoTitle titles={t("arte.plugins.title")} />
			<div className="arte-plugin">
				<div className="arte-plugin__text">
					<h3 className="arte-plugin-title">{t("arte.plugins.magnets.title")}</h3>
					<span className="text-normal">{t("arte.plugins.magnets.body")}</span>
				</div>
				<PluginWindow
					name={t("arte.plugins.magnets.title")}
					shot={magnetsShot}
					alt={t("arte.plugins.magnets.shotAlt")}
					size={[1000, 1892]}
				/>
			</div>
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

			<div className="arte-plugin is-reversed">
				<div className="arte-plugin__text">
					<h3 className="arte-plugin-title">{t("arte.plugins.gif.title")}</h3>
					<span className="text-normal">{t("arte.plugins.gif.body")}</span>
					<ul className="arte-features">
						{(t("arte.plugins.gif.features", { returnObjects: true }) as string[]).map((feature, index) => (
							<li key={feature}>
								<CoIcon name={["animation", "photo_library", "tune"][index]} size="3.6rem" />
								<span>{feature}</span>
							</li>
						))}
					</ul>
				</div>
				<div className="arte-plugin__windows">
					<PluginWindow
						name="FrameToGIF"
						shot={gifFramesShot}
						alt={t("arte.plugins.gif.framesShotAlt")}
						size={[760, 1800]}
					/>
					<PluginWindow
						name="FrameToGIF"
						shot={gifPreviewShot}
						alt={t("arte.plugins.gif.previewShotAlt")}
						size={[760, 1800]}
					/>
				</div>
			</div>
			<div className="arte-gif">
				<div className="arte-gif__frames">
					{FRAMES.map((frame, index) => (
						<figure key={frame}>
							<figcaption>{t("arte.plugins.gif.frame", { number: index + 1 })}</figcaption>
							<img src={frame} alt={frameAlts[index]} width={600} height={750} loading="lazy" />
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
						{FRAMES.map((frame) => (
							<img key={frame} src={frame} alt="" loading="lazy" />
						))}
					</div>
				</figure>
			</div>
			<small className="topito-note">{t("arte.plugins.gif.note")}</small>
		</div>
	);
};

export default CoPlugins;
