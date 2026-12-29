import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoBtn from "../../general/CoBtn";

const CoFuture = () => {
	const { t } = useTranslation();

	return (
		<div id={t("glue.anchors.future.id")} className="container-fluid grey">
			<CoTitle titles={t("glue.future.title")} />
			<span className="text-normal">{t("glue.future.body")}</span>
			<CoBtn type="secondary" text={t("glue.future.cta")} link="/works/io" />
		</div>
	);
};

export default CoFuture;
