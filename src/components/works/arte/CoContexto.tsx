import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoKPI from "../../general/CoKPI";
import CoIcon from "../io/CoIcon";
import { BRANDS } from "../io/brands";
import { AREA_ICONS } from "./areas";

import arrow from "../../../assets/imgs/vectores/arrow_outward.svg";
import bfDesktop from "../../../assets/imgs/works/arte/navidad-bf-escritorio.webp";
import bfMobile from "../../../assets/imgs/works/arte/navidad-bf-celular.webp";
import bvDesktop from "../../../assets/imgs/works/arte/navidad-bv-escritorio.webp";
import bvMobile from "../../../assets/imgs/works/arte/navidad-bv-celular.webp";

const SECTIONS = ["ask", "library", "plugins", "qa"];

// Una misma campaña en cuatro banners, en el orden de `arte.context.campaign.alts`.
const CAMPAIGN = [
	{ src: bfDesktop, size: [1600, 800] },
	{ src: bfMobile, size: [700, 987] },
	{ src: bvDesktop, size: [1600, 800] },
	{ src: bvMobile, size: [700, 1023] },
];

const CoContexto = () => {
	const { t } = useTranslation();
	const kpi = (name: string) => {
		const { value, desc } = t(`arte.context.${name}`, { returnObjects: true }) as { value: string; desc: string };
		return <CoKPI dato={value} desc={desc} imgs={[]} pos="center" />;
	};
	const campaignAlts = t("arte.context.campaign.alts", { returnObjects: true }) as string[];
	const bullets = t("arte.context.bullets", { returnObjects: true }) as { title: string; description: string }[];

	return (
		<div id={t("arte.anchors.context.id")} className="container-fluid grey">
			<CoTitle titles={t("arte.context.title")} />
			<span className="text-normal">{t("arte.context.intro")}</span>
			<figure className="arte-campaign">
				<div>
					{CAMPAIGN.map(({ src, size: [width, height] }, index) => (
						<img
							key={src}
							src={src}
							alt={campaignAlts[index]}
							width={width}
							height={height}
							loading="lazy"
							style={{ flexGrow: width / height }}
						/>
					))}
				</div>
				<figcaption>{t("arte.context.campaign.caption")}</figcaption>
			</figure>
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
