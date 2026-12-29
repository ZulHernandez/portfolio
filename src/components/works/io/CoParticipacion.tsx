import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoDots from "./CoDots";
import CoIcon from "./CoIcon";

const PART_ICONS = ["account_tree", "widgets", "style"];
const TEAM_ICONS = ["design_services", "sync"];

const CoParticipacion = () => {
	const { t } = useTranslation();
	const groups = [
		{ key: "mine", icons: PART_ICONS },
		{ key: "team", icons: TEAM_ICONS },
	];

	return (
		<div id={t("io.anchors.part.id")} className="container-fluid grey">
			<CoTitle titles={t("io.part.title")} />
			<div className="io-part">
				<CoDots total={100} filled={90} columns={10} label={t("io.part.label")} />
				<div className="io-part__figure">
					<strong>90%</strong>
					<span className="text-normal">{t("io.part.label")}</span>
				</div>
			</div>
			<div className="io-credits">
				{groups.map(({ key, icons }) => (
					<div className={`io-credits__group is-${key}`} key={key}>
						<h4>{t(`io.part.${key}.title`)}</h4>
						<div>
							{(t(`io.part.${key}.items`, { returnObjects: true }) as { title: string; description: string }[]).map(
								({ title, description }, index) => (
									<div className="io-credits__item" key={title}>
										<CoIcon name={icons[index]} size="5rem" />
										<h5>{title}</h5>
										<span>{description}</span>
									</div>
								)
							)}
						</div>
					</div>
				))}
			</div>
		</div>
	);
};

export default CoParticipacion;
