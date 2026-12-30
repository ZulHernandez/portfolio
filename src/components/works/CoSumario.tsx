import { useTranslation } from "react-i18next";
import { WORK_ASSETS } from "../context/worksAssets";
import CoModelViewer from "../general/CoModelViewer";

interface CoSumarioProps {
	/** Trabajo del que se toma la portada y el modelo 3D (ver worksAssets.ts). */
	slug: string;
	company?: string;
	title: string;
	date: string;
	description: string;
	role: string[];
	sector: string;
	team: string;
}

const CoSumario = ({ slug, title, date, description, role, sector, team }: CoSumarioProps) => {
	const { t } = useTranslation();
	const { cover, model } = WORK_ASSETS[slug];
	return (
		<div id={t("caseStudy.summary.id")} className="container-fluid">
			<div className="sumario-card">
				{model ? (
					<div className="sumario-card__photo model-cover">
						<CoModelViewer model={model} poster={cover} label={title} />
					</div>
				) : (
					<img className="sumario-card__photo" src={cover} alt={title} />
				)}
				<div className="sumario-card__body">
					<div className="sumario-card__body-text">
						<div className="sumario-card__body-text-upper">
							<div className="sumario-card__body-text-upper-head">
								<h1>{title}</h1>
								<span>{date}</span>
							</div>
							<span className="text-normal">{description}</span>
						</div>
						<div className="sumario-card__body-text-lower">
							<div className="sumario-card__body-text-lower-bullets">
								<h3>{t("caseStudy.role")}</h3>
								<span id="principal">{role[0]}</span>
								<span className="text-normal">{role[1]}</span>
							</div>
							<div className="sumario-card__body-text-lower-bullets">
								<h3>{t("caseStudy.sector")}</h3>
								<span className="text-normal">{sector}</span>
							</div>
							<div className="sumario-card__body-text-lower-bullets">
								<h3>{t("caseStudy.team")}</h3>
								<span className="text-normal">{team}</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default CoSumario;
