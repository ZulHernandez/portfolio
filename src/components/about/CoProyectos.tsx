import { useTranslation } from "react-i18next";

import CoBtn from "../general/CoBtn";
import CoTitle from "../general/CoTitle";
import { resolveLang, type Lang } from "../../utils/experienceData";

import saludCapas from "../../assets/imgs/about/projects/salud-capas.webp";
import saludNegroni from "../../assets/imgs/about/projects/salud-negroni.webp";
import saludSling from "../../assets/imgs/about/projects/salud-sling.webp";

interface Project {
	/** Clave de sus textos en about.projects. */
	slug: string;
	name: string;
	url: (lang: Lang) => string;
	color: string;
	/** Recortes sin fondo: archivo, medidas y ancho que ocupan (% del cuadro). */
	images: { src: string; width: number; height: number; size: number }[];
}

// Para sumar un proyecto: una entrada aquí y sus textos en about.projects.<slug>.
const PROJECTS: Project[] = [
	{
		slug: "salud",
		name: "¡Salud!",
		url: (lang) => `https://salud.zulhernandez.com/home/${lang}/lista`,
		color: "#4fb39b",
		images: [
			{ src: saludNegroni, width: 660, height: 900, size: 23 },
			{ src: saludCapas, width: 315, height: 900, size: 19 },
			{ src: saludSling, width: 395, height: 900, size: 19 },
		],
	},
];

const CoProyectos = () => {
	const { t, i18n } = useTranslation();
	const lang = resolveLang(i18n.language);

	return (
		<section id={t("about.anchors.projects.id")}>
			<CoTitle titles={t("about.projects.title")} />
			{PROJECTS.map(({ slug, name, url, color, images }) => (
				<article key={slug} className="project-card">
					<div
						className="project-card__stage"
						role="img"
						aria-label={t(`about.projects.${slug}.imgAlt`)}
						style={{ backgroundColor: color }}
					>
						{images.map(({ src, width, height, size }) => (
							<img key={src} src={src} width={width} height={height} alt="" style={{ width: `${size}%` }} />
						))}
					</div>
					<div className="project-card__body">
						<h3>{name}</h3>
						<p className="text-normal">{t(`about.projects.${slug}.text`)}</p>
						{/* El enlace cubre toda la tarjeta (ver .project-card en _about.scss). */}
						<CoBtn
							type="secondary"
							text={t("about.projects.open", { name })}
							link={url(lang)}
							ariaLabel={t("about.projects.openAlt", { name })}
						/>
					</div>
				</article>
			))}
		</section>
	);
};

export default CoProyectos;
