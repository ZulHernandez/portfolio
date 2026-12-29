import { useState } from "react";
import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoIcon from "../io/CoIcon";

import slack from "../../../assets/imgs/works/topito/slack.webp";
import figmaBf from "../../../assets/imgs/works/topito/figma-bf.webp";
import figmaBv from "../../../assets/imgs/works/topito/figma-bv.webp";
import workspace from "../../../assets/imgs/works/topito/workspace.webp";

const LEVEL_ICONS = ["edit_note", "tune", "smart_toy"];

const TOOLS = {
	slack: { icon: "chat", shots: [slack] },
	figma: { icon: "draw", shots: [figmaBf, figmaBv] },
	workspace: { icon: "docs", shots: [workspace] },
};
type ToolSlug = keyof typeof TOOLS;
const TOOL_SLUGS = Object.keys(TOOLS) as ToolSlug[];

const CoPuertas = () => {
	const { t } = useTranslation();
	const [tool, setTool] = useState<ToolSlug>("slack");
	const levels = t("topito.doors.levels", { returnObjects: true }) as {
		title: string;
		who: string;
		description: string;
	}[];
	const text = (key: string) => t(`topito.doors.tabs.${tool}.${key}`);

	return (
		<div id={t("topito.anchors.doors.id")} className="container-fluid">
			<CoTitle titles={t("topito.doors.title")} />
			<span className="text-normal">{t("topito.doors.body")}</span>
			<ol className="topito-levels">
				{levels.map(({ title, who, description }, index) => (
					<li key={title}>
						<CoIcon name={LEVEL_ICONS[index]} size="5.6rem" />
						<h3>{title}</h3>
						<strong>{who}</strong>
						<span>{description}</span>
					</li>
				))}
			</ol>
			<div className="activa-tab-switcher" role="group" aria-label={t("topito.doors.tabsLabel")}>
				{TOOL_SLUGS.map((slug) => (
					<button
						key={slug}
						type="button"
						className={`activa-tab-switcher__pill${tool === slug ? " is-active" : ""}`}
						onClick={() => setTool(slug)}
						aria-pressed={tool === slug}
					>
						<CoIcon name={TOOLS[slug].icon} size="1.8rem" />
						<span>{t(`topito.doors.tabs.${slug}.label`)}</span>
					</button>
				))}
			</div>
			<div className="topito-tool">
				<div className="topito-tool__shots">
					{TOOLS[tool].shots.map((shot, index) => (
						<img key={shot} src={shot} alt={index === 0 ? text("alt") : ""} />
					))}
				</div>
				<div className="topito-tool__text">
					<h3>{text("title")}</h3>
					<span className="text-normal">{text("description")}</span>
				</div>
			</div>
		</div>
	);
};

export default CoPuertas;
