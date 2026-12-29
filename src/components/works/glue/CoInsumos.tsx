import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";

const CoInsumos = () => {
	const { t } = useTranslation();

	return (
		<div id={t("glue.anchors.insumos.id")} className="container-fluid">
			<CoTitle titles={t("glue.insumos.title")} />
			<span className="text-normal">{t("glue.insumos.intro")}</span>
			{["fonts", "structure"].map((topic) => (
				<div className="bullet" key={topic}>
					<span className="subtitle">{t(`glue.insumos.${topic}.subtitle`)}</span>
					<span className="text-normal">{t(`glue.insumos.${topic}.intro`)}</span>
				</div>
			))}
		</div>
	);
};

export default CoInsumos;
