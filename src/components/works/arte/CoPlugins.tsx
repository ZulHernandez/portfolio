import { useState } from "react";
import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoLoopVideo from "../../general/CoLoopVideo";
import CoIcon from "../io/CoIcon";
import CoSeparador from "../io/CoSeparador";

import shotMx from "../../../assets/imgs/works/arte/plugin-imanes-mx.webp";
import shotCo from "../../../assets/imgs/works/arte/plugin-imanes-co.webp";
import shotCl from "../../../assets/imgs/works/arte/plugin-imanes-cl.webp";
import shotBv from "../../../assets/imgs/works/arte/plugin-imanes-bv.webp";
import gifShot from "../../../assets/imgs/works/arte/plugin-gif.webp";
import flipOn from "../../../assets/imgs/works/arte/flip-on.mp4";
import flipOnPoster from "../../../assets/imgs/works/arte/flip-on-poster.webp";
import frame01 from "../../../assets/imgs/works/arte/flip-on-01.webp";
import frame05 from "../../../assets/imgs/works/arte/flip-on-05.webp";
import frame07 from "../../../assets/imgs/works/arte/flip-on-07.webp";
import frame08 from "../../../assets/imgs/works/arte/flip-on-08.webp";
import frame13 from "../../../assets/imgs/works/arte/flip-on-13.webp";
import frame15 from "../../../assets/imgs/works/arte/flip-on-15.webp";

// Las hojas de precios que se cargaron en el plugin para cada captura, con precios
// de ejemplo. Hojas e imanes se quedan en español en los dos idiomas: son para las
// tiendas, y lo que cambia es cómo se dice «graduación» en cada país.
const SIZES = ["CH", "M", "G"];
const BF_MODELS = [
	{ model: "Ágata", marks: [true, true, true] },
	{ model: "Billie", marks: [true, true, true] },
	{ model: "Rivera", marks: [true, true, false] },
];
const bfSheet = (shot: string, word: string, prices: string[]) => ({
	shot,
	word,
	columns: SIZES,
	rows: BF_MODELS.map((row, index) => ({ ...row, price: prices[index] })),
});
const SHEETS = {
	mx: bfSheet(shotMx, "graduación", ["1990", "2190", "2590"]),
	co: bfSheet(shotCo, "fórmula", ["389.000", "429.000", "509.000"]),
	cl: bfSheet(shotCl, "receta", ["89.000", "99.000", "119.000"]),
	bv: {
		shot: shotBv,
		word: "",
		columns: ["Monof.", "Polar.", "Clip-on"],
		rows: [
			{ model: "Lotería", marks: [true, true, false], price: "1190" },
			{ model: "Chayote", marks: [true, false, false], price: "990" },
			{ model: "Marioneta", marks: [true, true, true], price: "1290" },
		],
	},
};
type Sheet = keyof typeof SHEETS;
const SHEET_SLUGS = Object.keys(SHEETS) as Sheet[];
const PAGE_ROWS = 12;

const FRAMES = [frame01, frame05, frame07, frame08, frame13, frame15];

// Copia los imanes que muestra el plugin en su vista previa.
const Magnet = ({ sheet }: { sheet: Sheet }) => {
	const { word, rows } = SHEETS[sheet];
	const [{ model, price }] = rows;
	if (sheet === "bv") {
		return (
			<div className="arte-magnet is-bv" lang="es">
				<div>
					<strong>{model}</strong>
					<svg viewBox="15 27.5 21 10" aria-hidden="true">
						<path d="M18.0032 32.4706L16.7263 30.8242L18.6732 31.386L18.5077 28.4211L20.0999 31.1051L21.4399 29.1935L21.6291 31.4406L24.4274 30.6369L21.9208 32.7437L23.5524 35.7711L20.5177 34.1403L18.3816 37.1053L18.5944 33.9842L15.7646 34.5617L18.0032 32.4706Z" />
						<path d="M30.1579 29.7592C27.9982 29.7592 26.1301 30.9764 25.2157 32.7632C26.1301 34.5422 27.9982 35.7671 30.1579 35.7671C32.3177 35.7671 34.1858 34.55 35.1002 32.7632C34.1858 30.9842 32.3177 29.7592 30.1579 29.7592Z" />
					</svg>
				</div>
				<p>
					<span>
						desde <b>${price}</b>
					</span>
					<small>incluye graduación monofocal y AR verde</small>
				</p>
			</div>
		);
	}
	return (
		<div className="arte-magnet" lang="es">
			<div>
				<strong>{model}</strong>
				<small>Talla: {SIZES.join(" - ")}</small>
			</div>
			<p>
				<span>
					Desde <b>${price}</b> con {word} monofocal
				</span>
				<small>✓ Progresivo</small>
			</p>
		</div>
	);
};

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
	const [sheet, setSheet] = useState<Sheet>("mx");
	const { shot, columns, rows } = SHEETS[sheet];

	return (
		<div id={t("arte.anchors.plugins.id")} className="container-fluid">
			<CoSeparador />
			<CoTitle titles={t("arte.plugins.title")} />
			<h3 className="arte-plugin-title">{t("arte.plugins.magnets.title")}</h3>
			<span className="text-normal">{t("arte.plugins.magnets.body")}</span>
			<div className="activa-tab-switcher" role="group" aria-label={t("arte.plugins.magnets.tabsLabel")}>
				{SHEET_SLUGS.map((slug) => (
					<button
						key={slug}
						type="button"
						className={`activa-tab-switcher__pill${sheet === slug ? " is-active" : ""}`}
						onClick={() => setSheet(slug)}
						aria-pressed={sheet === slug}
					>
						<span>{t(`arte.plugins.magnets.tabs.${slug}`)}</span>
					</button>
				))}
			</div>
			<div className="arte-flow">
				<figure>
					<table className="arte-sheet" lang="es">
						<thead>
							<tr>
								{["Modelo", ...columns, "Precio"].map((column) => (
									<th key={column}>{column}</th>
								))}
							</tr>
						</thead>
						<tbody>
							{rows.map(({ model, marks, price }) => (
								<tr key={model}>
									<td>{model}</td>
									{marks.map((mark, index) => (
										<td key={columns[index]}>{mark ? "✓" : ""}</td>
									))}
									<td>{price}</td>
								</tr>
							))}
						</tbody>
					</table>
					<figcaption>{t("arte.plugins.magnets.steps.sheet")}</figcaption>
				</figure>
				<div className="io-connector" aria-hidden="true" />
				<figure className="is-window">
					<PluginWindow
						name={t("arte.plugins.magnets.title")}
						shot={shot}
						alt={t(`arte.plugins.magnets.shotAlt.${sheet === "bv" ? "bv" : "bf"}`, {
							country: t(`arte.plugins.magnets.tabs.${sheet}`),
						})}
						size={[800, 1216]}
					/>
					<figcaption>{t("arte.plugins.magnets.steps.magnets")}</figcaption>
				</figure>
				<div className="io-connector" aria-hidden="true" />
				<figure>
					<div className={`arte-print${sheet === "bv" ? " is-bv" : ""}`}>
						<div className="arte-paper" aria-hidden="true">
							{Array.from({ length: PAGE_ROWS * 2 }, (_, index) => (
								<i key={index} />
							))}
						</div>
						<Magnet sheet={sheet} />
					</div>
					<figcaption>{t("arte.plugins.magnets.steps.print")}</figcaption>
				</figure>
			</div>
			<small className="topito-note">{t("arte.plugins.magnets.note")}</small>

			<h3 className="arte-plugin-title">{t("arte.plugins.gif.title")}</h3>
			<span className="text-normal">{t("arte.plugins.gif.body")}</span>
			<div className="arte-flow">
				<figure>
					<div className="arte-strip" role="img" aria-label={t("arte.plugins.gif.framesAlt")}>
						{FRAMES.map((frame) => (
							<img key={frame} src={frame} alt="" width={300} height={373} loading="lazy" />
						))}
					</div>
					<figcaption>{t("arte.plugins.gif.steps.frames")}</figcaption>
				</figure>
				<div className="io-connector" aria-hidden="true" />
				<figure className="is-window">
					<PluginWindow name="FrameToGIF" shot={gifShot} alt={t("arte.plugins.gif.shotAlt")} size={[760, 1240]} />
					<figcaption>{t("arte.plugins.gif.steps.plugin")}</figcaption>
				</figure>
				<div className="io-connector" aria-hidden="true" />
				<figure>
					<CoLoopVideo className="arte-result" src={flipOn} poster={flipOnPoster} label={t("arte.plugins.gif.alt")} />
					<figcaption>{t("arte.plugins.gif.steps.result")}</figcaption>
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
