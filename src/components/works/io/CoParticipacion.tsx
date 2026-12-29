import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoKPI from "../../general/CoKPI";

const CoParticipacion = () => {
	const { t } = useTranslation();
	const body = t("io.part.body", { returnObjects: true }) as string[];

	return (
		<div id={t("io.anchors.part.id")} className="container-fluid grey">
			<CoTitle titles={t("io.part.title")} />
			<div className="io-part">
				<CoKPI dato={t("io.part.value")} desc={t("io.part.label")} imgs={[]} pos="center" color="#FF2079" />
				<div>
					{body.map((text) => (
						<p className="text-normal" key={text}>
							{text}
						</p>
					))}
				</div>
			</div>
		</div>
	);
};

export default CoParticipacion;
