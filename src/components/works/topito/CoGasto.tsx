import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoIcon from "../io/CoIcon";
import CoSeparador from "../io/CoSeparador";

const WORKERS = [
	{ icon: "draw", color: "#ff2079" },
	{ icon: "spellcheck", color: "#2088ff" },
	{ icon: "travel_explore", color: "#7e34fd" },
	{ icon: "dns", color: "#4d4d4d" },
];

const CoGasto = () => {
	const { t } = useTranslation();
	const workers = t("topito.spending.workers", { returnObjects: true }) as {
		title: string;
		job: string;
		why: string;
	}[];

	return (
		<div id={t("topito.anchors.spending.id")} className="container-fluid">
			<CoSeparador />
			<CoTitle titles={t("topito.spending.title")} />
			<span className="text-normal">{t("topito.spending.body")}</span>
			<div className="topito-big">
				<strong>{t("topito.spending.value")}</strong>
				<span>{t("topito.spending.valueDesc")}</span>
			</div>
			<div className="io-tasks">
				{workers.map(({ title, job, why }, index) => (
					<div className="activa-phase-card" key={title} style={{ backgroundColor: WORKERS[index].color }}>
						<CoIcon name={WORKERS[index].icon} size="4.8rem" />
						<h5>{title}</h5>
						<span className="text-normal">
							<b>{job}.</b> {why}
						</span>
					</div>
				))}
			</div>
		</div>
	);
};

export default CoGasto;
