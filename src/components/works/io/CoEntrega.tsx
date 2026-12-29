import { useState } from "react";
import type { ReactElement, CSSProperties } from "react";
import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";

// El sistema sale de Figma por dos caminos: a código y a los equipos que arman
// sus propias interfaces. Se muestran como dos flujos seleccionables.

const iconProps = {
	width: 28,
	height: 28,
	viewBox: "0 0 24 24",
	fill: "none" as const,
	stroke: "currentColor",
	strokeWidth: 1.6,
	strokeLinecap: "round" as const,
	strokeLinejoin: "round" as const,
};

const IconDesign = () => (
	<svg {...iconProps}>
		<rect x="3" y="3" width="7" height="7" rx="1.2" />
		<rect x="14" y="3" width="7" height="7" rx="1.2" />
		<rect x="3" y="14" width="7" height="7" rx="1.2" />
		<circle cx="17.5" cy="17.5" r="3.5" />
	</svg>
);

const IconJson = () => (
	<svg {...iconProps}>
		<path d="M8 4c-2 0-3 1-3 3v3c0 1-.5 2-2 2 1.5 0 2 1 2 2v3c0 2 1 3 3 3" />
		<path d="M16 4c2 0 3 1 3 3v3c0 1 .5 2 2 2-1.5 0-2 1-2 2v3c0 2-1 3-3 3" />
	</svg>
);

const IconTerminal = () => (
	<svg {...iconProps}>
		<rect x="2.5" y="4" width="19" height="16" rx="2" />
		<path d="M6.5 9l3.5 3-3.5 3" />
		<path d="M13 15h5" />
	</svg>
);

const IconBook = () => (
	<svg {...iconProps}>
		<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z" />
		<path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3" />
		<path d="M9 7.5h6M9 11h4" />
	</svg>
);

const IconApply = () => (
	<svg {...iconProps}>
		<circle cx="12" cy="12" r="9" />
		<path d="M8 12.5l2.5 2.5 5.5-6" />
	</svg>
);

const IconFile = () => (
	<svg {...iconProps}>
		<path d="M6 3h8l4 4v14H6z" />
		<path d="M14 3v4h4M9 12h6M9 16h4" />
	</svg>
);

const IconScreen = () => (
	<svg {...iconProps}>
		<rect x="3" y="4" width="18" height="16" rx="2" />
		<path d="M3 8.5h18M7 12.5h5M7 16h8" />
	</svg>
);

type FlowSlug = "code" | "teams";

interface FlowStepText {
	label: string;
	description: string;
}

const FLOW_ICONS: Record<FlowSlug, (() => ReactElement)[]> = {
	code: [IconDesign, IconJson, IconTerminal, IconBook],
	teams: [IconDesign, IconFile, IconScreen, IconApply],
};

const FLOW_COLORS: Record<FlowSlug, string> = {
	code: "#FF2079",
	teams: "#5010F3",
};

const CoEntrega = () => {
	const { t } = useTranslation();
	const [flow, setFlow] = useState<FlowSlug>("code");
	const [activeStep, setActiveStep] = useState(0);

	const flowSlugs: FlowSlug[] = ["code", "teams"];

	const stepsBySlug = Object.fromEntries(
		flowSlugs.map((slug) => [
			slug,
			(t(`io.delivery.flows.${slug}`, { returnObjects: true }) as FlowStepText[]).map(
				(step, index) => ({ ...step, Icon: FLOW_ICONS[slug][index] })
			),
		])
	) as Record<FlowSlug, (FlowStepText & { Icon: () => ReactElement })[]>;

	const steps = stepsBySlug[flow];
	const color = FLOW_COLORS[flow];

	const selectFlow = (slug: FlowSlug) => {
		setFlow(slug);
		setActiveStep(0);
	};

	return (
		<div id={t("io.anchors.delivery.id")} className="container-fluid grey">
			<CoTitle titles={t("io.delivery.title")} />
			<h3 className="io-lead">{t("io.delivery.lead")}</h3>
			<div className="handoff-flow">
				<div className="handoff-flow__tabs">
					{flowSlugs.map((slug) => (
						<button
							key={slug}
							type="button"
							className={`handoff-flow__tab ${flow === slug ? "active" : ""}`}
							style={{ "--tab-accent": FLOW_COLORS[slug] } as CSSProperties}
							onClick={() => selectFlow(slug)}
							aria-pressed={flow === slug}
						>
							{t(`io.delivery.tabs.${slug}`)}
						</button>
					))}
				</div>
				<div className="handoff-flow__steps" style={{ color }}>
					{steps.map((step, index) => (
						<div key={index} className="handoff-flow__step-wrap">
							{index !== 0 && <div className="handoff-flow__connector" />}
							<button
								type="button"
								className="handoff-flow__node"
								style={{ color: activeStep === index ? color : undefined }}
								onClick={() => setActiveStep(index)}
								aria-pressed={activeStep === index}
							>
								<step.Icon />
								<span>{step.label}</span>
							</button>
						</div>
					))}
				</div>
				<div className="handoff-flow__description">
					<span className="text-normal">{steps[activeStep].description}</span>
				</div>
			</div>
			<span className="text-normal">{t("io.delivery.ready")}</span>
		</div>
	);
};

export default CoEntrega;
