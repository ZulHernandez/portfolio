import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoCards from "./CoCards";
import type { CardText } from "./CoCards";
import arrow from "../../../assets/imgs/works/glue/arrow_back.svg";

const CoResultado = () => {
	const { t } = useTranslation();

	return (
		<div id={t("io.anchors.result.id")} className="container-fluid">
			<CoTitle titles={t("io.result.title")} />
			<div className="io-change">
				<div>
					<span>{t("io.result.before.label")}</span>
					<strong>{t("io.result.before.value")}</strong>
				</div>
				<img loading="lazy" src={arrow} alt="" />
				<div className="io-change__now">
					<span>{t("io.result.after.label")}</span>
					<strong>{t("io.result.after.value")}</strong>
				</div>
			</div>
			<span className="text-normal">{t("io.result.caption")}</span>
			<CoCards cards={t("io.result.teams", { returnObjects: true }) as CardText[]} />
		</div>
	);
};

export default CoResultado;
