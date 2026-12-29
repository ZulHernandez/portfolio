import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoIcon from "./CoIcon";
import CoSeparador from "./CoSeparador";
import arrow from "../../../assets/imgs/works/glue/arrow_back.svg";

const TEAM_ICONS = [
	{ icon: "monitoring", color: "#ff2079", items: ["eyeglasses", "precision_manufacturing", "history"] },
	{ icon: "lan", color: "#5010f3", items: ["badge", "admin_panel_settings"] },
	{ icon: "route", color: "#ff7520", items: ["language", "point_of_sale", "dns"] },
];

// Días hábiles: una semana segura y otra posible, contra menos de un día.
const Days = ({ solid, maybe = 0, partial = false }: { solid: number; maybe?: number; partial?: boolean }) => (
	<div className="io-days" aria-hidden="true">
		{Array.from({ length: solid + maybe }, (_, i) => (
			<i key={i} className={partial ? "is-partial" : i >= solid ? "is-maybe" : ""} />
		))}
	</div>
);

const CoResultado = () => {
	const { t } = useTranslation();
	const teams = t("io.result.teams", { returnObjects: true }) as {
		title: string;
		description: string;
		items: string[];
	}[];

	return (
		<div id={t("io.anchors.result.id")} className="container-fluid">
			<CoSeparador />
			<CoTitle titles={t("io.result.title")} />
			<span className="text-normal">{t("io.result.caption")}</span>
			<div className="io-change">
				<div>
					<span>{t("io.result.before.label")}</span>
					<Days solid={5} maybe={5} />
					<strong>{t("io.result.before.value")}</strong>
				</div>
				<img loading="lazy" src={arrow} alt="" />
				<div className="io-change__now">
					<span>{t("io.result.after.label")}</span>
					<Days solid={1} partial />
					<strong>{t("io.result.after.value")}</strong>
				</div>
			</div>

			<h3 className="io-subtitle">{t("io.result.teamsTitle")}</h3>
			<div className="io-teams">
				{teams.map(({ title, description, items }, index) => {
					const { icon, color, items: icons } = TEAM_ICONS[index];
					return (
						<div className="io-teams__card" key={title}>
							<div className="io-teams__header" style={{ color }}>
								<CoIcon name={icon} size="3.2rem" />
								<h4>{title}</h4>
							</div>
							<span className="text-normal">{description}</span>
							<ul>
								{items.map((item, i) => (
									<li key={item}>
										<CoIcon name={icons[i]} size="2.4rem" />
										<span>{item}</span>
									</li>
								))}
							</ul>
						</div>
					);
				})}
			</div>
		</div>
	);
};

export default CoResultado;
