import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoKPI from "../../general/CoKPI";
import CoBrandDemo from "./CoBrandDemo";

const CoArquitectura = () => {
	const { t } = useTranslation();
	const kpis = t("io.architecture.kpis", { returnObjects: true }) as { value: string; label: string }[];

	return (
		<div id={t("io.anchors.architecture.id")} className="container-fluid grey">
			<CoTitle titles={t("io.architecture.title")} />
			<h3 className="io-lead">{t("io.architecture.lead")}</h3>
			<span className="text-normal">{t("io.architecture.body")}</span>
			<div className="io-kpis">
				{kpis.map(({ value, label }) => (
					<CoKPI key={label} dato={value} desc={label} imgs={[]} pos="center" color="#FF2079" />
				))}
			</div>
			<span className="text-normal">{t("io.architecture.shared")}</span>
			<CoBrandDemo />
		</div>
	);
};

export default CoArquitectura;
