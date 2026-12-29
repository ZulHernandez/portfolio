import { useContext, useEffect } from "react";
import { NavigationContext } from "../../components/context/NavigationContext";

import { useLocation } from "react-router-dom";

import CoNavLeft from "../../components/general/CoNavLeft";
import CoSumario from "../../components/works/CoSumario";
import CoContexto from "../../components/works/topito/CoContexto";
import CoPuertas from "../../components/works/topito/CoPuertas";
import CoFormas from "../../components/works/topito/CoFormas";
import CoAprender from "../../components/works/topito/CoAprender";
import CoGasto from "../../components/works/topito/CoGasto";
import CoResultado from "../../components/works/topito/CoResultado";
import CoOrigen from "../../components/works/topito/CoOrigen";
import CoSeo from "../../components/general/CoSeo";
import { useTranslation } from "react-i18next";

const RoTopito = () => {
	const { setRuta, setAmplio } = useContext(NavigationContext);
	const location = useLocation();
	const { t } = useTranslation();

	useEffect(() => {
		setRuta("/works/topito"); // Se ejecuta después del renderizado inicial
	}, [setRuta]);

	useEffect(() => {
		setAmplio(false); // Reset amplio on route change
	}, [location.pathname, setAmplio]);

	const sumario = {
		title: t("topito.summary.title"),
		date: t("topito.summary.dateRange"),
		description: t("topito.summary.description"),
		bullets: {
			role: t("topito.summary.role", { returnObjects: true }) as string[],
			sector: t("topito.summary.sector"),
			team: t("topito.summary.team"),
		},
	};

	const anclas = [
		{ text: t("caseStudy.summary.label"), id: t("caseStudy.summary.id") },
		{ text: t("topito.anchors.context.label"), id: t("topito.anchors.context.id") },
		{ text: t("topito.anchors.doors.label"), id: t("topito.anchors.doors.id") },
		{ text: t("topito.anchors.demo.label"), id: t("topito.anchors.demo.id") },
		{ text: t("topito.anchors.learning.label"), id: t("topito.anchors.learning.id") },
		{ text: t("topito.anchors.spending.label"), id: t("topito.anchors.spending.id") },
		{ text: t("topito.anchors.result.label"), id: t("topito.anchors.result.id") },
	];

	return (
		<>
			<CoSeo routeKey="topito" path="/works/topito" />
			<CoNavLeft anclas={anclas} />
			<div>
				<CoSumario
					slug="topito"
					title={sumario.title}
					date={sumario.date}
					description={sumario.description}
					role={sumario.bullets.role}
					sector={sumario.bullets.sector}
					team={sumario.bullets.team}
				/>
				<CoContexto />
				<CoPuertas />
				<CoFormas />
				<CoAprender />
				<CoGasto />
				<CoResultado />
				<CoOrigen />
			</div>
		</>
	);
};

export default RoTopito;
