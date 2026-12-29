import { Fragment, useState } from "react";
import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoIcon from "./CoIcon";
import CoSeparador from "./CoSeparador";

// El sistema sale de Figma por dos caminos: a código y a los equipos que arman
// sus propias interfaces. Se muestran como dos flujos seleccionables.
type FlowSlug = "code" | "teams";

interface FlowStepText {
	label: string;
	description: string;
}

const FLOWS: Record<FlowSlug, { icon: string; steps: string[] }> = {
	code: { icon: "code_blocks", steps: ["draw", "data_object", "code_blocks", "auto_stories"] },
	teams: { icon: "groups", steps: ["draw", "draft", "web", "task_alt"] },
};
const FLOW_SLUGS = Object.keys(FLOWS) as FlowSlug[];

const CoEntrega = () => {
	const { t } = useTranslation();
	const [flow, setFlow] = useState<FlowSlug>("code");
	const steps = t(`io.delivery.flows.${flow}`, { returnObjects: true }) as FlowStepText[];

	return (
		<div id={t("io.anchors.delivery.id")} className="container-fluid">
			<CoSeparador />
			<CoTitle titles={t("io.delivery.title")} />
			<span className="text-normal">{t("io.delivery.body")}</span>
			<div className="activa-tab-switcher" role="group" aria-label={t("io.delivery.tabsLabel")}>
				{FLOW_SLUGS.map((slug) => (
					<button
						key={slug}
						type="button"
						className={`activa-tab-switcher__pill${flow === slug ? " is-active" : ""}`}
						onClick={() => setFlow(slug)}
						aria-pressed={flow === slug}
					>
						<CoIcon name={FLOWS[slug].icon} size="1.8rem" />
						<span>{t(`io.delivery.tabs.${slug}`)}</span>
					</button>
				))}
			</div>
			<div className="io-flow">
				{steps.map(({ label, description }, index) => (
					<Fragment key={label}>
						{index > 0 && <div className="io-connector" />}
						<div className="io-flow__step">
							<CoIcon name={FLOWS[flow].steps[index]} size="5.6rem" />
							<h4>{label}</h4>
							<span>{description}</span>
						</div>
					</Fragment>
				))}
			</div>
			<span className="text-normal">{t("io.delivery.ready")}</span>
		</div>
	);
};

export default CoEntrega;
