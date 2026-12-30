import { useTranslation } from "react-i18next";

import CoBtn from "../general/CoBtn";
import CoConozca from "../general/CoConozca";
import CoTitle from "../general/CoTitle";
import CoWorkList from "../general/CoWorkList";
import useWorksData from "../context/useWorksData";
import { resolveLang } from "../../utils/experienceData";
import { nextCase, toTrabajoItem } from "../../utils/worksData";

// Cierre de todos los casos: el siguiente, el regreso a Works y el contacto.
const CoCaseEnd = ({ slug }: { slug: string }) => {
	const { t, i18n } = useTranslation();
	const { data } = useWorksData();
	const next = nextCase(data?.works ?? [], slug);

	return (
		<>
			<div className="container-fluid case-end">
				{next && (
					<>
						<CoTitle titles={t("caseStudy.next")} />
						<CoWorkList trabajos={[toTrabajoItem(next, resolveLang(i18n.language))]} />
					</>
				)}
				<div className="work__cta">
					<CoBtn type="secondary" text={t("caseStudy.seeAll")} link="/works" />
				</div>
			</div>
			<CoConozca />
		</>
	);
};

export default CoCaseEnd;
