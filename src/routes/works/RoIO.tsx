import { useContext, useEffect } from "react";
import { NavigationContext } from "../../components/context/NavigationContext";

import { useLocation } from "react-router-dom";

import CoNavLeft from "../../components/general/CoNavLeft";
import CoSumario from "../../components/works/CoSumario";
import CoContexto from "../../components/works/io/CoContexto";
import CoArquitectura from "../../components/works/io/CoArquitectura";
import CoClaude from "../../components/works/io/CoClaude";
import CoEntrega from "../../components/works/io/CoEntrega";
import CoResultado from "../../components/works/io/CoResultado";
import CoParticipacion from "../../components/works/io/CoParticipacion";
import CoSeo from "../../components/general/CoSeo";
import { useTranslation } from "react-i18next";

const RoIO = () => {
	const { setRuta, setAmplio } = useContext(NavigationContext);
	const location = useLocation();
	const { t } = useTranslation();

	useEffect(() => {
		setRuta("/works/io"); // Se ejecuta después del renderizado inicial
	}, [setRuta]);

	useEffect(() => {
		setAmplio(false); // Reset amplio on route change
	}, [location.pathname, setAmplio]);

	const sumario = {
		title: t("io.summary.title"),
		date: t("io.summary.dateRange"),
		description: t("io.summary.description"),
		bullets: {
			role: t("io.summary.role", { returnObjects: true }) as string[],
			sector: t("io.summary.sector"),
			team: t("io.summary.team"),
		},
	};

	const anclasIO = [
		{ text: t("caseStudy.summary.label"), id: t("caseStudy.summary.id") },
		{ text: t("io.anchors.context.label"), id: t("io.anchors.context.id") },
		{ text: t("io.anchors.architecture.label"), id: t("io.anchors.architecture.id") },
		{ text: t("io.anchors.claude.label"), id: t("io.anchors.claude.id") },
		{ text: t("io.anchors.delivery.label"), id: t("io.anchors.delivery.id") },
		{ text: t("io.anchors.result.label"), id: t("io.anchors.result.id") },
		{ text: t("io.anchors.part.label"), id: t("io.anchors.part.id") },
	];

	return (
		<>
			<CoSeo routeKey="io" path="/works/io" />
			<CoNavLeft anclas={anclasIO} />
			<div>
				<CoSumario
					slug="io"
					title={sumario.title}
					date={sumario.date}
					description={sumario.description}
					role={sumario.bullets.role}
					sector={sumario.bullets.sector}
					team={sumario.bullets.team}
				/>
				<CoContexto />
				<CoArquitectura />
				<CoClaude />
				<CoEntrega />
				<CoResultado />
				<CoParticipacion />
			</div>
		</>
	);
};

export default RoIO;
