import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoKPI from "../../general/CoKPI";
import CoLoopVideo from "../../general/CoLoopVideo";

import step3 from "../../../assets/imgs/works/hubbub/step3.svg";
import step3Mov from "../../../assets/imgs/works/hubbub/step3-mov.svg";

import planEs from "../../../assets/imgs/works/hubbub/planProgaming-es.svg";
import planEn from "../../../assets/imgs/works/hubbub/planProgaming-en.svg";
import techEs from "../../../assets/imgs/works/hubbub/tech-es.svg";
import techEn from "../../../assets/imgs/works/hubbub/tech-en.svg";

import hubbubLogo from "../../../assets/imgs/works/hubbub/hubbubLogo.svg";
import phpLogo from "../../../assets/imgs/works/hubbub/phpLogo.svg";
import reactLogo from "../../../assets/imgs/works/hubbub/reactLogo.svg";

import g1 from "../../../assets/imgs/works/hubbub/gifs/g1.mp4";
import g1Poster from "../../../assets/imgs/works/hubbub/gifs/g1-poster.webp";
import g2 from "../../../assets/imgs/works/hubbub/gifs/g2.mp4";
import g2Poster from "../../../assets/imgs/works/hubbub/gifs/g2-poster.webp";
import g3 from "../../../assets/imgs/works/hubbub/gifs/g3.mp4";
import g3Poster from "../../../assets/imgs/works/hubbub/gifs/g3-poster.webp";
import g4 from "../../../assets/imgs/works/hubbub/gifs/g4.mp4";
import g4Poster from "../../../assets/imgs/works/hubbub/gifs/g4-poster.webp";
import g5 from "../../../assets/imgs/works/hubbub/gifs/g5.mp4";
import g5Poster from "../../../assets/imgs/works/hubbub/gifs/g5-poster.webp";
import g6 from "../../../assets/imgs/works/hubbub/gifs/g6.mp4";
import g6Poster from "../../../assets/imgs/works/hubbub/gifs/g6-poster.webp";
import g7 from "../../../assets/imgs/works/hubbub/gifs/g7.mp4";
import g7Poster from "../../../assets/imgs/works/hubbub/gifs/g7-poster.webp";
import g8 from "../../../assets/imgs/works/hubbub/gifs/g8.mp4";
import g8Poster from "../../../assets/imgs/works/hubbub/gifs/g8-poster.webp";
import g9 from "../../../assets/imgs/works/hubbub/gifs/g9.mp4";
import g9Poster from "../../../assets/imgs/works/hubbub/gifs/g9-poster.webp";

const SKETCHES = [
	{ src: g1, poster: g1Poster, label: "Sketch 1" },
	{ src: g2, poster: g2Poster, label: "Sketch 2" },
	{ src: g3, poster: g3Poster, label: "Sketch 3" },
	{ src: g4, poster: g4Poster, label: "Sketch 4" },
	{ src: g5, poster: g5Poster, label: "Sketch 5" },
	{ src: g6, poster: g6Poster, label: "Sketch 6" },
	{ src: g7, poster: g7Poster, label: "Sketch 7" },
	{ src: g8, poster: g8Poster, label: "Sketch 8" },
	{ src: g9, poster: g9Poster, label: "Sketch 9" },
];

interface StepText {
	title: string;
	text: string;
}

interface ProgramSteps {
	planning: StepText;
	coding: StepText;
	implementation: StepText;
}

interface PlanLegendItem {
	title: string;
	bullets: string[];
}

interface PlanLegendData {
	general: PlanLegendItem;
	noise: PlanLegendItem;
	viewNoise: PlanLegendItem;
}

interface PlanKPIItem {
	title: string;
	desc: string;
}

interface PlanKPIData {
	hours: PlanKPIItem;
	modules: PlanKPIItem;
	weeks: PlanKPIItem;
}

interface VersionInfo {
	dateRange: string;
	description: string;
	techLabel: string;
	techDesc: string;
	branchLabel: string;
	branchDesc: string;
}

interface Versions {
	php: VersionInfo;
	react: VersionInfo;
}

const CoProgra = () => {
	const { t, i18n } = useTranslation();

	const steps = t("hubbub.progra.steps", { returnObjects: true }) as ProgramSteps;
	const stepColumns = [steps.planning, steps.coding, steps.implementation];

	const planLegendData = t("hubbub.progra.planLegend", { returnObjects: true }) as PlanLegendData;
	const planLegend = [
		{ ...planLegendData.general, color: "#FF2079" },
		{ ...planLegendData.noise, color: "#2088FF" },
		{ ...planLegendData.viewNoise, color: "#FF7520" },
	];

	const planKPIData = t("hubbub.progra.planKPI", { returnObjects: true }) as PlanKPIData;
	const planKPI = [planKPIData.hours, planKPIData.modules, planKPIData.weeks];

	const versions = t("hubbub.progra.versions", { returnObjects: true }) as Versions;

	return (
		<div id={t("hubbub.anchors.progra.id")} className="container-fluid">
			<CoTitle titles={t("hubbub.progra.title")} />
			<span className="text-normal">{t("hubbub.progra.intro")}</span>
			<center style={{ width: "100%" }}>
				<img className="step-image" loading="lazy" src={step3} alt="step 3" />
				<img
					className="step-image-mov"
					loading="lazy"
					src={step3Mov}
					alt="step 3 mov"
				/>
			</center>
			<div className="step-columns">
				{stepColumns.map((col, index) => (
					<div key={index} className="step-column three-columns">
						<h3 className="subtitle">{col.title}</h3>
						<br />
						<span className="text-normal">{col.text}</span>
					</div>
				))}
			</div>
			<span className="text-normal">{t("hubbub.progra.implementationNote")}</span>
			<div style={{ width: "100%" }}>
				<h3 className="subtitle">{t("hubbub.progra.planningSection.heading")}</h3>
				<br />
				<span className="text-normal">{t("hubbub.progra.planningSection.intro")}</span>
			</div>
			<center style={{ width: "100%" }}>
				<img
					style={{ width: "80%" }}
					loading="lazy"
					src={i18n.language === "es" ? planEs : planEn}
					alt={t("hubbub.progra.planningSection.heading")}
				/>
			</center>
			<div className="step-columns">
				{planLegend.map((col, index) => (
					<div key={index} className="step-column three-columns">
						<h3 className="text-normal" style={{ color: col.color }}>
							{col.title}
						</h3>
						<br />
						{col.bullets.map((bullet, idx) => (
							<p key={idx} className="text-normal">
								• {bullet}
							</p>
						))}
					</div>
				))}
			</div>
			<div className="step-columns">
				{planKPI.map((kpi, index) => (
					<div key={index} className="step-column three-columns">
						<CoKPI
							dato={kpi.title}
							desc={kpi.desc}
							imgs={[]}
							imgSize="0"
							pos="center"
							color="#000"
						/>
					</div>
				))}
			</div>
			<span className="text-normal">{t("hubbub.progra.techIntro")}</span>
			<center style={{ width: "100%" }}>
				<img
					style={{ width: "50%" }}
					loading="lazy"
					src={i18n.language === "es" ? techEs : techEn}
					alt={t("hubbub.progra.techIntro")}
				/>
			</center>
			<div style={{ width: "100%" }}>
				<h3 className="subtitle">{t("hubbub.progra.codingSection.heading")}</h3>
				<br />
				<span className="text-normal">{t("hubbub.progra.codingSection.intro")}</span>
			</div>
			<div className="tokens-list">
				<div className="tokens-list__card">
					<div className="tokens-list__card-header">
						<div className="tokens-list__card-header-title">
							<img loading="lazy" src={hubbubLogo} alt="hubbub" />
							<span className="text-normal">+</span>
							<img loading="lazy" src={phpLogo} alt="PHP" />
						</div>
						<span>{versions.php.dateRange}</span>
					</div>
					<span className="text-normal">{versions.php.description}</span>
					<CoKPI
						title=""
						dato={versions.php.techLabel}
						desc={versions.php.techDesc}
						imgs={[]}
						imgSize="0"
						pos="center"
						color="#000"
					/>
					<div className="tech-chart">
						<div className="tech-chart-element" style={{ width: "44.7%" }}>
							<div id="js" />
							<span>
								JavaScript <br /> 44.7%
							</span>
						</div>
						<div className="tech-chart-element" style={{ width: "41.5%" }}>
							<div id="php" />
							<span>
								PHP <br /> 41.5%
							</span>
						</div>
						<div className="tech-chart-element" style={{ width: "13.8%" }}>
							<div id="scss" />
							<span>
								SCSS <br /> 13.8%
							</span>
						</div>
					</div>
					<CoKPI
						title=""
						dato={versions.php.branchLabel}
						desc={versions.php.branchDesc}
						imgs={[]}
						imgSize="0"
						pos="center"
						color="#000"
					/>
				</div>
				<div className="tokens-list__card">
					<div className="tokens-list__card-header">
						<div className="tokens-list__card-header-title">
							<img loading="lazy" src={hubbubLogo} alt="hubbub" />
							<span className="text-normal">+</span>
							<img loading="lazy" src={reactLogo} alt="PHP" />
						</div>
						<span>{versions.react.dateRange}</span>
					</div>
					<span className="text-normal">{versions.react.description}</span>
					<CoKPI
						title=""
						dato={versions.react.techLabel}
						desc={versions.react.techDesc}
						imgs={[]}
						imgSize="0"
						pos="center"
						color="#000"
					/>
					<div className="tech-chart">
						<div className="tech-chart-element" style={{ width: "88.2%" }}>
							<div id="js" />
							<span>
								JavaScript <br /> 88.2%
							</span>
						</div>
						<div className="tech-chart-element" style={{ width: "0.4%" }}>
							<div id="html" />
						</div>
						<div className="tech-chart-element" style={{ width: "11.4%" }}>
							<div id="scss" />
							<span>
								SCSS <br /> 11.4%
							</span>
						</div>
					</div>
					<CoKPI
						title=""
						dato={versions.react.branchLabel}
						desc={versions.react.branchDesc}
						imgs={[]}
						imgSize="0"
						pos="center"
						color="#000"
					/>
				</div>
			</div>
			<span className="text-normal">{t("hubbub.progra.vizIntro")}</span>
			<div id="sketches" className="sketches">
				<div className="sketch-row1">
					{SKETCHES.slice(0, 3).map((sketch) => (
						<CoLoopVideo key={sketch.src} {...sketch} />
					))}
				</div>
				<div className="sketch-row2">
					{SKETCHES.slice(3, 8).map((sketch) => (
						<CoLoopVideo key={sketch.src} {...sketch} />
					))}
				</div>
				<CoLoopVideo {...SKETCHES[8]} className="sketch-full" />
			</div>
			<div id="sketches-mov" className="sketches">
				{SKETCHES.map((sketch, index) => (
					<CoLoopVideo key={sketch.src} id={`gif-${index + 1}`} {...sketch} />
				))}
			</div>
		</div>
	);
};

export default CoProgra;
