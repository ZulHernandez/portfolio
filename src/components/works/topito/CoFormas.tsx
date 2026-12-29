import { useState } from "react";
import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoSeparador from "../io/CoSeparador";

// Lo que cambia entre versiones va entre asteriscos y se resalta. Los textos se
// quedan en español en los dos idiomas: las diferencias son del español.
const COPY = {
	mx: "Tus *nuevos lentes* te esperan en tu *Templo* más cercano. *#cuatroojos*",
	co: "Tus *nuevas gafas* te esperan en tu *Templo* más cercano. *#cuatroojos*",
	cl: "Tus *nuevos lentes* te esperan en tu *Templo* más cercano. *#piti*",
	bv: "*¡Quiero estrenar!* Tus *lentes todo incluido* te esperan en tu *tienda* más cercana.",
};
type Version = keyof typeof COPY;
const VERSIONS = Object.keys(COPY) as Version[];

const CoFormas = () => {
	const { t } = useTranslation();
	const [version, setVersion] = useState<Version>("mx");

	return (
		<div id={t("topito.anchors.demo.id")} className="container-fluid">
			<CoSeparador />
			<CoTitle titles={t("topito.demo.title")} />
			<span className="text-normal">{t("topito.demo.body")}</span>
			<div className="activa-tab-switcher" role="group" aria-label={t("topito.demo.tabsLabel")}>
				{VERSIONS.map((slug) => (
					<button
						key={slug}
						type="button"
						className={`activa-tab-switcher__pill${version === slug ? " is-active" : ""}`}
						onClick={() => setVersion(slug)}
						aria-pressed={version === slug}
					>
						<span>{t(`topito.demo.tabs.${slug}`)}</span>
					</button>
				))}
			</div>
			<div className="topito-copy" aria-live="polite">
				<p className={version === "bv" ? "is-bv" : "is-bf"} lang="es">
					{COPY[version].split("*").map((part, index) => (index % 2 ? <mark key={index}>{part}</mark> : part))}
				</p>
				<span className="text-normal">{t(`topito.demo.why.${version}`)}</span>
			</div>
			<small className="topito-note">{t("topito.demo.note")}</small>
		</div>
	);
};

export default CoFormas;
