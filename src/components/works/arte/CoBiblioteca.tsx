import { useState } from "react";
import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoIcon from "../io/CoIcon";
import CoSeparador from "../io/CoSeparador";

// Templates reales de la biblioteca, por grupo: archivo y proporción (ancho / alto).
const GROUPS = {
	campaigns: { icon: "campaign", pieces: [["campana-story", 0.561], ["campana-feed", 0.8], ["campana-cuadrado", 1]] },
	email: { icon: "mail", pieces: [["correo-1", 0.671], ["correo-4", 0.698], ["correo-3", 0.527], ["correo-2", 0.669]] },
	web: { icon: "web", pieces: [["web-bv", 2.025], ["web-bf", 0.738]] },
	store: { icon: "storefront", pieces: [["tienda-portacanvas", 1.297], ["tienda-horario", 1]] },
	support: { icon: "menu_book", pieces: [["apoyo-bf", 0.856], ["apoyo-bv", 0.594], ["apoyo-bf-2", 0.616]] },
} as const;
type Group = keyof typeof GROUPS;
const GROUP_SLUGS = Object.keys(GROUPS) as Group[];

const files = import.meta.glob<string>("../../../assets/imgs/works/arte/*.webp", { eager: true, import: "default" });

const CoBiblioteca = () => {
	const { t } = useTranslation();
	const [group, setGroup] = useState<Group>("campaigns");

	return (
		<div id={t("arte.anchors.library.id")} className="container-fluid">
			<CoSeparador />
			<CoTitle titles={t("arte.library.title")} />
			<span className="text-normal">{t("arte.library.body")}</span>
			<div className="activa-tab-switcher" role="group" aria-label={t("arte.library.tabsLabel")}>
				{GROUP_SLUGS.map((slug) => (
					<button
						key={slug}
						type="button"
						className={`activa-tab-switcher__pill${group === slug ? " is-active" : ""}`}
						onClick={() => setGroup(slug)}
						aria-pressed={group === slug}
					>
						<CoIcon name={GROUPS[slug].icon} size="1.8rem" />
						<span>{t(`arte.library.groups.${slug}.label`)}</span>
					</button>
				))}
			</div>
			<div className="arte-library">
				<div className="arte-library__stage" key={group}>
					{GROUPS[group].pieces.map(([name, ratio], index) => (
						<img
							key={name}
							src={files[`../../../assets/imgs/works/arte/${name}.webp`]}
							alt={index === 0 ? t(`arte.library.groups.${group}.alt`) : ""}
							style={{ aspectRatio: ratio, flexGrow: ratio, animationDelay: `${index * 80}ms` }}
						/>
					))}
				</div>
				<p aria-live="polite">{t(`arte.library.groups.${group}.description`)}</p>
			</div>
			<small className="topito-note">{t("arte.library.note")}</small>
		</div>
	);
};

export default CoBiblioteca;
