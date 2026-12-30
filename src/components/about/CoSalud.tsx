import { useTranslation } from "react-i18next";

import CoBtn from "../general/CoBtn";
import { resolveLang } from "../../utils/experienceData";

import glass from "../../assets/imgs/about/salud/old-fashioned.svg";

// Un trago real del catálogo, con los datos y el vaso del proyecto. Cada
// ingrediente: color en ¡Salud! y mililitros, de arriba hacia abajo en el vaso.
const DRINK = {
	name: "mai tai",
	calories: 271,
	alcohol: 20.58,
	ingredients: [
		["#f7f6f4", 0.5], // solución salina
		["#5a4a06", 0.5], // absenta
		["#d8e5ec", 2.5], // crema de menta blanca
		["#fbbc26", 7.5], // falernum
		["#a73715", 7.5], // amaretto
		["#ece5d7", 7.5], // jarabe de almendra
		["#d1c665", 22.5], // jugo de limón
		["#e87405", 15], // curaçao seco
		["#ee9702", 30], // ron de piña
		["#f09702", 30], // ron caribeño
	] as [string, number][],
};

// Hueco del vaso old fashioned y qué parte de su altura se llena.
const LIQUID = {
	path: "M0 0H130L123 111C123 111 109.494 114.325 101 117C86.612 121.531 82.5 131 65 131C47.5 131 43.388 121.531 29 117C20.5059 114.325 7 111 7 111L0 0Z",
	x: 35,
	y: 20,
	width: 130,
	height: 131,
	fill: 0.875,
};

const total = DRINK.ingredients.reduce((sum, [, ml]) => sum + ml, 0);
const level = LIQUID.height * LIQUID.fill;
const layers = DRINK.ingredients.map(([color, ml], index) => {
	const above = DRINK.ingredients.slice(0, index).reduce((sum, [, prev]) => sum + prev, 0);
	return {
		color,
		y: LIQUID.height - level + (above / total) * level,
		// Medio punto de más, bajo la capa siguiente, para que no se vea la unión.
		height: (ml / total) * level + 0.5,
	};
});

// Tarjeta con el estilo de las miniaturas de ¡Salud! (og-image.php en ese repo).
const CoSalud = () => {
	const { t, i18n } = useTranslation();
	const name = "¡Salud!";

	return (
		<article className="salud-card">
			<div className="salud-card__drink" role="img" aria-label={t("about.projects.salud.imgAlt")}>
				<svg viewBox="30 18 140 184">
					<image href={glass} width="200" height="200" />
					<clipPath id="salud-liquid">
						<path d={LIQUID.path} />
					</clipPath>
					<g transform={`translate(${LIQUID.x} ${LIQUID.y})`} clipPath="url(#salud-liquid)">
						{layers.map(({ color, y, height }, index) => (
							<rect key={index} y={y} width={LIQUID.width} height={height} fill={color} />
						))}
					</g>
				</svg>
				<div className="salud-card__swatches">
					{DRINK.ingredients.map(([color], index) => (
						<span key={index} style={{ backgroundColor: color }} />
					))}
				</div>
			</div>
			<div className="salud-card__body">
				<h3>{name}</h3>
				<p className="salud-card__name">{DRINK.name}</p>
				<p className="salud-card__stats">
					<span>
						<b>{DRINK.calories}</b> kcal
					</span>
					<span>
						<b>{DRINK.alcohol}%</b> alc./vol.
					</span>
				</p>
				<p className="text-normal">{t("about.projects.salud.text")}</p>
				{/* El enlace cubre toda la tarjeta (ver .salud-card en _salud.scss). */}
				<CoBtn
					type="secondary"
					text={t("about.projects.open", { name })}
					link={`https://salud.zulhernandez.com/home/${resolveLang(i18n.language)}/lista`}
					ariaLabel={t("about.projects.openAlt", { name })}
				/>
			</div>
		</article>
	);
};

export default CoSalud;
