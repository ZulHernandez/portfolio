import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";

const SITE_URL = "https://zulhernandez.com";

interface CoSeoProps {
	/** Clave bajo el namespace `seo` de i18n (seo.<routeKey>.title/description). */
	routeKey: string;
	/** Ruta usada para construir canonical/og:url (p. ej. "/works/glue"; "/" para home). */
	path: string;
	/** Para páginas que no deben indexarse (p. ej. 404) — sobreescribe el
	 * "index, follow" por defecto de index.html. */
	noindex?: boolean;
}

// El sitio es una SPA con <title>/meta description fijos en index.html (los
// mismos para cualquier ruta). Esto los sobreescribe por ruta — vía
// react-helmet-async — para que cada página/case study se indexe y se
// comparta con su propio título y descripción. La miniatura ya viene en el
// HTML de cada página (scripts/generate-seo-html.mjs y generate-og.mjs).
const CoSeo = ({ routeKey, path, noindex }: CoSeoProps) => {
	const { t } = useTranslation();
	const title = t(`seo.${routeKey}.title`);
	const description = t(`seo.${routeKey}.description`);
	const url = `${SITE_URL}${path}`;

	return (
		<Helmet>
			<title>{title}</title>
			<meta name="description" content={description} />
			<link rel="canonical" href={url} />
			{noindex && <meta name="robots" content="noindex, follow" />}

			<meta property="og:title" content={title} />
			<meta property="og:description" content={description} />
			<meta property="og:url" content={url} />

			<meta name="twitter:title" content={title} />
			<meta name="twitter:description" content={description} />
		</Helmet>
	);
};

export default CoSeo;
