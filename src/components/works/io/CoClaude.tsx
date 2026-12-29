import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoIcon from "./CoIcon";
import CoSeparador from "./CoSeparador";
import { BRANDS } from "./brands";

// Fragmento real de la guía de Button; las guías del sistema están en inglés.
const GUIDE = `# Button

Use when the user commits an action:
submit, add to cart, continue.
Avoid when navigating to another page.

- One primary button per view.
- Labels are verbs in sentence case.
- A11y: native <button>, visible focus
  ring, target ≥ 44px.`;

const TASK_ICONS = ["fact_check", "menu_book", "description", "deployed_code"];
// Los mismos colores de las fases de investigación de Activa.
const TASK_COLORS = ["#ff2079", "#2088ff", "#ff7520", "#7e34fd"];

const CoClaude = () => {
	const { t } = useTranslation();
	const tasks = t("io.claude.tasks", { returnObjects: true }) as { title: string; description: string }[];
	const voices = t("io.claude.voices", { returnObjects: true }) as { topic: string; bf: string; bv: string }[];

	return (
		<div id={t("io.anchors.claude.id")} className="container-fluid">
			<CoSeparador />
			<CoTitle titles={t("io.claude.title")} />
			<span className="text-normal">{t("io.claude.body")}</span>
			<div className="io-tasks">
				{tasks.map(({ title, description }, index) => (
					<div className="activa-phase-card" key={title} style={{ backgroundColor: TASK_COLORS[index] }}>
						<CoIcon name={TASK_ICONS[index]} size="4.8rem" />
						<h5>{title}</h5>
						<span className="text-normal">{description}</span>
					</div>
				))}
			</div>

			<h3 className="io-subtitle">{t("io.claude.guidesTitle")}</h3>
			<div className="io-guides">
				<div className="io-guides__figure">
					<strong>+90</strong>
					<span>{t("io.claude.guides")}</span>
				</div>
				<div className="io-guide" lang="en">
					<div className="io-guide__bar">
						<CoIcon name="description" size="1.8rem" />
						<span>button.md</span>
					</div>
					<pre>
						<code>{GUIDE}</code>
					</pre>
				</div>
			</div>

			<h3 className="io-subtitle">{t("io.claude.voiceTitle")}</h3>
			<span className="text-normal">{t("io.claude.voice")}</span>
			<div className="io-voices" lang="es">
				<div className="io-voices__row io-voices__row--head">
					<span />
					<img src={BRANDS.bf.logo} alt={BRANDS.bf.name} />
					<img src={BRANDS.bv.logo} alt={BRANDS.bv.name} />
				</div>
				{voices.map(({ topic, bf, bv }) => (
					<div className="io-voices__row" key={topic}>
						<span>{topic}</span>
						<p className="is-bf">{bf}</p>
						<p className="is-bv">{bv}</p>
					</div>
				))}
			</div>
		</div>
	);
};

export default CoClaude;
