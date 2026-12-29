import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoKPI from "../../general/CoKPI";
import CoIcon from "../io/CoIcon";
import { BRANDS } from "../io/brands";

import arrow from "../../../assets/imgs/vectores/arrow_outward.svg";

interface StatText {
	value: string;
	desc: string;
}

const SECTIONS = ["doors", "learning", "spending"];
const TASK_ICONS = ["spellcheck", "draw", "autorenew", "public"];

const CoContexto = () => {
	const { t } = useTranslation();
	const kpi = (name: string) => {
		const { value, desc } = t(`topito.context.${name}`, { returnObjects: true }) as StatText;
		return <CoKPI dato={value} desc={desc} imgs={[]} pos="center" />;
	};
	const bullets = t("topito.context.bullets", { returnObjects: true }) as { title: string; description: string }[];

	return (
		<div id={t("topito.anchors.context.id")} className="container-fluid grey">
			<CoTitle titles={t("topito.context.title")} />
			<span className="text-normal">{t("topito.context.intro")}</span>
			<div className="io-stats">
				<div className="io-stats__item">
					<div className="io-stats__figure topito-logos">
						{[BRANDS.bf, BRANDS.bv].map(({ name, logo }) => (
							<img key={name} src={logo} alt={name} />
						))}
					</div>
					{kpi("brands")}
				</div>
				<div className="io-stats__item">
					<div className="io-stats__figure topito-codes" aria-hidden="true">
						{["MX", "CO", "CL"].map((code) => (
							<b key={code}>{code}</b>
						))}
					</div>
					{kpi("countries")}
				</div>
				<div className="io-stats__item">
					<div className="io-stats__figure io-stats__figure--team">
						{TASK_ICONS.map((name) => (
							<CoIcon key={name} name={name} size="3.6rem" />
						))}
					</div>
					{kpi("tasks")}
				</div>
			</div>
			<span className="text-normal">{t("topito.context.turn")}</span>
			<div className="activa-ejes">
				<span className="text-normal">{t("topito.context.participationIntro")}</span>
				<br />
				<br />
				<br />
				{bullets.map(({ title, description }, index) => (
					<div key={title} className="bullet-point">
						<a href={`#${t(`topito.anchors.${SECTIONS[index]}.id`)}`}>
							<div>
								<span className="bullet-point__title">{title}</span>
								<img loading="lazy" src={arrow} alt={t("topito.context.goToAlt", { title })} />
							</div>
						</a>
						<br />
						<span className="text-normal">{description}</span>
						<br />
						<br />
					</div>
				))}
			</div>
		</div>
	);
};

export default CoContexto;
