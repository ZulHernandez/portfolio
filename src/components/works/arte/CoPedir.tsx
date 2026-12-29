import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoIcon from "../io/CoIcon";
import { AREA_ICONS } from "./areas";

const FIELD_ICONS = ["sell", "public", "style", "calendar_month"];
// Días antes de la salida, en el orden de `arte.ask.dates`; el último es la salida.
const DAYS = [28, 16, 14, 9, 7, 0];

const CoPedir = () => {
	const { t } = useTranslation();
	const fields = t("arte.ask.fields", { returnObjects: true }) as { label: string; value: string }[];
	const areas = t("arte.ask.areas", { returnObjects: true }) as string[];
	const dates = t("arte.ask.dates", { returnObjects: true }) as string[];

	return (
		<div id={t("arte.anchors.ask.id")} className="container-fluid">
			<CoTitle titles={t("arte.ask.title")} />
			<span className="text-normal">{t("arte.ask.body")}</span>
			<div className="arte-request">
				<div className="arte-request__form">
					<h3>{t("arte.ask.formTitle")}</h3>
					<dl>
						{fields.map(({ label, value }, index) => (
							<div key={label}>
								<CoIcon name={FIELD_ICONS[index]} size="max(2.4rem, 18px)" />
								<dt>{label}</dt>
								<dd>{value}</dd>
							</div>
						))}
					</dl>
				</div>
				<div className="io-connector" aria-hidden="true" />
				<ul className="arte-request__areas">
					{areas.map((area, index) => (
						<li key={area} style={{ animationDelay: `${index * 90}ms` }}>
							<CoIcon name={AREA_ICONS[index]} size="max(4rem, 28px)" />
							<strong>{area}</strong>
							<span>
								<CoIcon name="task_alt" size="max(1.8rem, 16px)" />
								<CoIcon name="folder_open" size="max(1.8rem, 16px)" />
							</span>
						</li>
					))}
					<li className="is-legend">
						<span>
							<CoIcon name="task_alt" size="max(1.8rem, 16px)" />
							{t("arte.ask.legendTasks")}
						</span>
						<span>
							<CoIcon name="folder_open" size="max(1.8rem, 16px)" />
							{t("arte.ask.legendFolder")}
						</span>
					</li>
				</ul>
			</div>
			<span className="text-normal">{t("arte.ask.datesIntro")}</span>
			<ol className="arte-countdown">
				{dates.map((label, index) => (
					<li
						key={label}
						className={DAYS[index] === 0 ? "is-launch" : ""}
						style={{ "--at": (DAYS[0] - DAYS[index]) / DAYS[0] } as CSSProperties}
					>
						<strong>{DAYS[index]}</strong>
						<span>{label}</span>
					</li>
				))}
			</ol>
			<small className="topito-note">{t("arte.ask.datesUnit")}</small>
			<span className="text-normal">{t("arte.ask.status")}</span>
		</div>
	);
};

export default CoPedir;
