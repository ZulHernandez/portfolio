import { useTranslation } from "react-i18next";

import CoTitle from "../general/CoTitle";
import CoSalud from "./CoSalud";

// Proyectos personales. Cada uno trae su tarjeta con su propio estilo; para sumar
// otro, su componente va en esta lista y sus textos en about.projects.
const PROJECTS = [CoSalud];

const CoProyectos = () => {
	const { t } = useTranslation();

	return (
		<section id={t("about.anchors.projects.id")}>
			<CoTitle titles={t("about.projects.title")} />
			{PROJECTS.map((Project, index) => (
				<Project key={index} />
			))}
		</section>
	);
};

export default CoProyectos;
