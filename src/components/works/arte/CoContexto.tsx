import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoKPI from "../../general/CoKPI";
import CoIcon from "../io/CoIcon";
import { BRANDS } from "../io/brands";
import { AREA_ICONS } from "./areas";

import arrow from "../../../assets/imgs/vectores/arrow_outward.svg";

const SECTIONS = ["ask", "library", "plugins", "qa"];

const CoContexto = () => {
	const { t } = useTranslation();
	const kpi = (name: string) => {
		const { value, desc } = t(`arte.context.${name}`, { returnObjects: true }) as { value: string; desc: string };
		return <CoKPI dato={value} desc={desc} imgs={[]} pos="center" />;
	};
	const bullets = t("arte.context.bullets", { returnObjects: true }) as { title: string; description: string }[];

	return (
		<div id={t("arte.anchors.context.id")} className="container-fluid grey">
			<CoTitle titles={t("arte.context.title")} />
			<span className="text-normal">{t("arte.context.intro")}</span>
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
					<div className="io-stats__figure arte-areas-figure">
						{AREA_ICONS.map((name) => (
							<CoIcon key={name} name={name} size="3.6rem" />
						))}
					</div>
					{kpi("areas")}
				</div>
			</div>
			<span className="text-normal">{t("arte.context.turn")}</span>
			<div className="activa-ejes">
				<span className="text-normal">{t("arte.context.participationIntro")}</span>
				<br />
				<br />
				<br />
				{bullets.map(({ title, description }, index) => (
					<div key={title} className="bullet-point">
						<a href={`#${t(`arte.anchors.${SECTIONS[index]}.id`)}`}>
							<div>
								<span className="bullet-point__title">{title}</span>
								<img loading="lazy" src={arrow} alt={t("arte.context.goToAlt", { title })} />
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
