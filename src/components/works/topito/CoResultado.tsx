import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoIcon from "../io/CoIcon";
import CoSeparador from "../io/CoSeparador";

const TEAMS = [
	{ icon: "route", color: "#ff7520" },
	{ icon: "support_agent", color: "#2088ff" },
	{ icon: "monitoring", color: "#ff2079" },
	{ icon: "campaign", color: "#7e34fd" },
	{ icon: "draw", color: "#5010f3" },
	{ icon: "code_blocks", color: "#4d4d4d" },
];

const CoResultado = () => {
	const { t } = useTranslation();
	const teams = t("topito.result.teams", { returnObjects: true }) as { title: string; description: string }[];

	return (
		<div id={t("topito.anchors.result.id")} className="container-fluid">
			<CoSeparador />
			<CoTitle titles={t("topito.result.title")} />
			<span className="text-normal">{t("topito.result.body")}</span>
			<div className="topito-hits">
				<div className="topito-hits__bubbles" aria-hidden="true">
					{[true, true, true, false].map((hit, index) => (
						<i key={index} className={hit ? "is-hit" : ""} />
					))}
				</div>
				<div className="topito-big">
					<strong>{t("topito.result.value")}</strong>
					<span>{t("topito.result.valueDesc")}</span>
				</div>
			</div>
			<h3 className="io-subtitle">{t("topito.result.teamsTitle")}</h3>
			<div className="topito-teams">
				{teams.map(({ title, description }, index) => (
					<div className="io-teams__card" key={title}>
						<div className="io-teams__header" style={{ color: TEAMS[index].color }}>
							<CoIcon name={TEAMS[index].icon} size="3.2rem" />
							<h4>{title}</h4>
						</div>
						<span className="text-normal">{description}</span>
					</div>
				))}
			</div>
		</div>
	);
};

export default CoResultado;
