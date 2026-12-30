import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import CoTitle from "../general/CoTitle";
import CoWorkList from "../general/CoWorkList";

import close from "../../assets/imgs/vectores/close.svg";

import useWorksData from "../context/useWorksData";
import { toTrabajoItem } from "../../utils/worksData";
import { resolveLang } from "../../utils/experienceData";

const CoTrabajos = () => {
	const { t, i18n } = useTranslation();
	const { data } = useWorksData();
	const lang = resolveLang(i18n.language);

	// Ya resueltos al idioma activo — se recalcula solo cuando cambian los
	// datos o el idioma, no en cada render (toTrabajoItem crea objetos nuevos).
	const trabajos = useMemo(
		() => (data?.works ?? []).map((work) => toTrabajoItem(work, lang)),
		[data, lang]
	);

	// Cada categoría se identifica por su nombre en inglés, para que el filtro
	// siga activo al cambiar de idioma. El orden sale de `categories` en
	// works.json; un tag que no esté ahí va al final.
	const categorias = useMemo(() => {
		const orden = (data?.categories ?? []).map((category) => category.en);
		const posicion = (id: string) => (orden.includes(id) ? orden.indexOf(id) : orden.length);
		const porId = new Map<string, { id: string; label: string; total: number }>();

		(data?.works ?? []).forEach(({ tags }) =>
			tags.en.forEach((id, index) => {
				const total = (porId.get(id)?.total ?? 0) + 1;
				porId.set(id, { id, label: tags[lang][index], total });
			})
		);
		return [...porId.values()].sort((a, b) => posicion(a.id) - posicion(b.id));
	}, [data, lang]);

	const [filtro, setFiltro] = useState("");
	const activeTag = categorias.find(({ id }) => id === filtro)?.label ?? "";

	const destacados = useMemo(() => {
		if (activeTag === "") return trabajos;
		return trabajos.filter((trabajo) => trabajo.tags.includes(activeTag));
	}, [activeTag, trabajos]);

	return (
		<div id={t("works.id")} className="container-fluid">
			<CoTitle titles={t("works.heading")} />
			<span className="text-normal">{t("works.chooseTag")}</span>
			<div className="tags-list">
				{trabajos.length > 0 && (
					<button
						type="button"
						aria-pressed={filtro === ""}
						onClick={() => setFiltro("")}
						className={filtro === "" ? "tags-list__tag active" : "tags-list__tag"}
						style={{ background: filtro === "" ? undefined : "none" }}
					>
						<span>{t("works.allTags")}</span>{" "}
						<span className="tags-list__count">{trabajos.length}</span>
					</button>
				)}
				{categorias.map(({ id, label, total }) => (
					<button
						type="button"
						aria-pressed={id === filtro}
						onClick={() => setFiltro(filtro === id ? "" : id)}
						className={
							id === filtro ? "tags-list__tag active" : "tags-list__tag"
						}
						key={id}
						style={{ background: id === filtro ? undefined : "none" }}
					>
						<span>{label}</span>{" "}
						<span className="tags-list__count">{total}</span>
						<img loading="lazy" src={close} alt={t("works.closeAlt")} />
					</button>
				))}
			</div>
			<CoWorkList
				trabajos={destacados}
				activeTag={activeTag}
			/>
		</div>
	);
};

export default CoTrabajos;
