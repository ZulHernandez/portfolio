import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";

const CoProblema = () => {
	const { t } = useTranslation();
	const body = t("io.problem.body", { returnObjects: true }) as string[];

	return (
		<div id={t("io.anchors.problem.id")} className="container-fluid">
			<CoTitle titles={t("io.problem.title")} />
			<h3 className="io-lead">{t("io.problem.lead")}</h3>
			<div className="io-columns">
				{body.map((text) => (
					<p className="text-normal" key={text}>
						{text}
					</p>
				))}
			</div>
		</div>
	);
};

export default CoProblema;
