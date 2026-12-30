/** Si `link` es la sección del sitio en la que está `ruta`; un caso cuenta como Works. */
export const isActiveLink = (ruta: string, link: string): boolean =>
	ruta === link || (link !== "/" && ruta.startsWith(`${link}/`));
