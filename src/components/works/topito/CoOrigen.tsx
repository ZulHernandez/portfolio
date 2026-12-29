import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoBtn from "../../general/CoBtn";

const CoOrigen = () => {
	const { t } = useTranslation();

	return (
		<div className="container-fluid grey">
			<CoTitle titles={t("topito.origin.title")} />
			<span className="text-normal">{t("topito.origin.body")}</span>
			<CoBtn type="secondary" text={t("topito.origin.cta")} link="/works/io" />
		</div>
	);
};

export default CoOrigen;
