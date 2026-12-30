import { useTranslation } from "react-i18next";

import CoTitle from "../../../components/general/CoTitle";

const CoColoquio = () => {
	const { t } = useTranslation();

	return (
		<div id={t("hubbub.anchors.colloquium.id")} className="container-fluid grey">
			<CoTitle titles={t("hubbub.colloquium.title")} />
			<span className="text-normal">{t("hubbub.colloquium.body")}</span>
		</div>
	);
};

export default CoColoquio;
