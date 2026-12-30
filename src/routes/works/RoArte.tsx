import { useContext, useEffect } from "react";
import { NavigationContext } from "../../components/context/NavigationContext";

import { useLocation } from "react-router-dom";

import CoNavLeft from "../../components/general/CoNavLeft";
import CoSumario from "../../components/works/CoSumario";
import CoContexto from "../../components/works/arte/CoContexto";
import CoPedir from "../../components/works/arte/CoPedir";
import CoBiblioteca from "../../components/works/arte/CoBiblioteca";
import CoPlugins from "../../components/works/arte/CoPlugins";
import CoRevisar from "../../components/works/arte/CoRevisar";
import CoResultado from "../../components/works/arte/CoResultado";
import CoSeo from "../../components/general/CoSeo";
import { useTranslation } from "react-i18next";

const RoArte = () => {
	const { setRuta, setAmplio } = useContext(NavigationContext);
	const location = useLocation();
	const { t } = useTranslation();

	useEffect(() => {
		setRuta("/works/arte"); // Se ejecuta después del renderizado inicial
	}, [setRuta]);

	useEffect(() => {
		setAmplio(false); // Reset amplio on route change
	}, [location.pathname, setAmplio]);

	const sumario = {
		title: t("arte.summary.title"),
		date: t("arte.summary.dateRange"),
		description: t("arte.summary.description"),
		bullets: {
			role: t("arte.summary.role", { returnObjects: true }) as string[],
			sector: t("arte.summary.sector"),
			team: t("arte.summary.team"),
		},
	};

	const anclas = [
		{ text: t("caseStudy.summary.label"), id: t("caseStudy.summary.id") },
		{ text: t("arte.anchors.context.label"), id: t("arte.anchors.context.id") },
		{ text: t("arte.anchors.ask.label"), id: t("arte.anchors.ask.id") },
		{ text: t("arte.anchors.library.label"), id: t("arte.anchors.library.id") },
		{ text: t("arte.anchors.plugins.label"), id: t("arte.anchors.plugins.id") },
		{ text: t("arte.anchors.qa.label"), id: t("arte.anchors.qa.id") },
		{ text: t("arte.anchors.result.label"), id: t("arte.anchors.result.id") },
	];

	return (
		<>
			<CoSeo routeKey="arte" path="/works/arte" />
			<CoNavLeft anclas={anclas} />
			<div>
				<CoSumario
					slug="arte"
					title={sumario.title}
					date={sumario.date}
					description={sumario.description}
					role={sumario.bullets.role}
					sector={sumario.bullets.sector}
					team={sumario.bullets.team}
				/>
				<CoContexto />
				<CoPedir />
				<CoBiblioteca />
				<CoPlugins />
				<CoRevisar />
				<CoResultado />
			</div>
		</>
	);
};

export default RoArte;
