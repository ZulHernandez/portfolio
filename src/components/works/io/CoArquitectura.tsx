import { Fragment } from "react";
import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoBrandDemo from "./CoBrandDemo";
import CoDots from "./CoDots";
import CoIcon from "./CoIcon";

const SEMANTICS = 858;
const SHARED = 526;
const LEVEL_ICONS = ["database", "tune", "widgets"];

const CoArquitectura = () => {
	const { t } = useTranslation();
	const levels = t("io.architecture.levels", { returnObjects: true }) as {
		value: string;
		label: string;
		example: string;
	}[];

	return (
		<div id={t("io.anchors.architecture.id")} className="container-fluid">
			<CoTitle titles={t("io.architecture.title")} />
			<span className="text-normal">{t("io.architecture.body")}</span>
			<div className="io-levels">
				{levels.map(({ value, label, example }, index) => (
					<Fragment key={label}>
						{index > 0 && <div className="io-connector" />}
						<div className="io-levels__level">
							<CoIcon name={LEVEL_ICONS[index]} size="5rem" />
							<strong>{value}</strong>
							<span>{label}</span>
							<code>{example}</code>
						</div>
					</Fragment>
				))}
			</div>

			<h3 className="io-subtitle">{t("io.architecture.sharedTitle")}</h3>
			<div className="io-shared">
				<CoDots total={SEMANTICS} filled={SHARED} columns={66} label={t("io.architecture.sharedAlt")} />
				<div className="io-shared__legend">
					<div className="is-shared">
						<strong>{SHARED}</strong>
						<span>{t("io.architecture.sharedLabel")}</span>
					</div>
					<div>
						<strong>{SEMANTICS - SHARED}</strong>
						<span>{t("io.architecture.variesLabel")}</span>
					</div>
				</div>
			</div>

			<h3 className="io-subtitle">{t("io.demo.title")}</h3>
			<span className="text-normal">{t("io.demo.hint")}</span>
			<CoBrandDemo />
		</div>
	);
};

export default CoArquitectura;
