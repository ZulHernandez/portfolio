import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import CoTitle from "../general/CoTitle";
import CoWorkList from "../general/CoWorkList";

import close from "../../assets/imgs/vectores/close.svg";

import useWorksData from "../context/useWorksData";
import { toTrabajoItem } from "../../utils/worksData";
import { resolveLang } from "../../utils/experienceData";

const FILTER_PARAM = "categoria";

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

	// Cada categoría se identifica por su `id` de works.json, igual en ambos
	// idiomas. Ahí también sale el orden; un tag que no esté en la lista va al
	// final y usa su nombre en inglés como id.
	const categorias = useMemo(() => {
		const orden = data?.categories ?? [];
		const posicion = (id: string) => {
			const index = orden.findIndex((category) => category.id === id);
			return index === -1 ? orden.length : index;
		};
		const porId = new Map<string, { id: string; label: string; total: number }>();

		(data?.works ?? []).forEach(({ tags }) =>
			tags.en.forEach((tag, index) => {
				const id = orden.find((category) => category.en === tag)?.id ?? tag;
				const total = (porId.get(id)?.total ?? 0) + 1;
				porId.set(id, { id, label: tags[lang][index], total });
			})
		);
		return [...porId.values()].sort((a, b) => posicion(a.id) - posicion(b.id));
	}, [data, lang]);

	// El filtro vive en la URL (?categoria=ia) para conservarlo al volver de un
	// caso, recargar o compartir. Un valor desconocido equivale a "Todos".
	const [params, setParams] = useSearchParams();
	const activa = categorias.find(({ id }) => id === params.get(FILTER_PARAM));
	const filtro = activa?.id ?? "";
	const activeTag = activa?.label ?? "";

	const setFiltro = (id: string) =>
		setParams(
			(prev) => {
				if (id) prev.set(FILTER_PARAM, id);
				else prev.delete(FILTER_PARAM);
				return prev;
			},
			{ replace: true }
		);

	const destacados = useMemo(() => {
		if (activeTag === "") return trabajos;
		return trabajos.filter((trabajo) => trabajo.tags.includes(activeTag));
	}, [activeTag, trabajos]);

	return (
		<div id={t("works.id")} className="container-fluid">
			<CoTitle as="h1" titles={t("works.heading")} />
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
