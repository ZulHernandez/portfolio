import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoKPI from "../../general/CoKPI";
import CoIcon from "./CoIcon";
import { BRANDS, BRAND_SLUGS } from "./brands";

import arrow from "../../../assets/imgs/vectores/arrow_outward.svg";

interface StatText {
	value: string;
	desc: string;
}

interface ParticipationBullet {
	title: string;
	description: string;
}

const CoContexto = () => {
	const { t } = useTranslation();
	const stat = (name: string) => t(`io.context.${name}`, { returnObjects: true }) as StatText;
	const kpi = (name: string) => <CoKPI dato={stat(name).value} desc={stat(name).desc} imgs={[]} pos="center" />;

	const refs = ["architecture", "claude", "delivery"].map((key) => `#${t(`io.anchors.${key}.id`)}`);
	const bullets = t("io.context.bullets", { returnObjects: true }) as ParticipationBullet[];

	return (
		<div id={t("io.anchors.context.id")} className="container-fluid grey">
			<CoTitle titles={t("io.context.title")} />
			<span className="text-normal">{t("io.context.intro")}</span>
			<div className="io-stats">
				<div className="io-stats__item">
					<div className="io-stats__figure io-logos">
						{BRAND_SLUGS.map((slug) => (
							<img key={slug} src={BRANDS[slug].logo} alt={BRANDS[slug].name} />
						))}
					</div>
					{kpi("brands")}
				</div>
				<div className="io-stats__item">
					<div className="io-stats__figure">
						<CoIcon name="hourglass_top" size="7rem" />
					</div>
					{kpi("review")}
				</div>
				<div className="io-stats__item">
					<div className="io-stats__figure io-stats__figure--team">
						{["monitoring", "route", "lan", "deployed_code"].map((name) => (
							<CoIcon key={name} name={name} size="3.6rem" />
						))}
					</div>
					{kpi("teams")}
				</div>
			</div>
			<span className="text-normal">{t("io.context.turn")}</span>
			<div className="activa-ejes">
				<span className="text-normal">{t("io.context.participationIntro")}</span>
				<br />
				<br />
				<br />
				{bullets.map((bullet, index) => (
					<div key={bullet.title} className="bullet-point">
						<a href={refs[index]}>
							<div>
								<span className="bullet-point__title">{bullet.title}</span>
								<img loading="lazy" src={arrow} alt={t("io.context.goToAlt", { title: bullet.title })} />
							</div>
						</a>
						<br />
						<span className="text-normal">{bullet.description}</span>
						<br />
						<br />
					</div>
				))}
			</div>
		</div>
	);
};

export default CoContexto;
