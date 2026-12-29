import { useSyncExternalStore } from "react";
import { MOBILE_BREAKPOINT } from "../../utils/breakpoints";

const QUERY = `(max-width: ${MOBILE_BREAKPOINT}px)`;

const subscribe = (onChange: () => void) => {
	const media = window.matchMedia(QUERY);
	media.addEventListener("change", onChange);
	return () => media.removeEventListener("change", onChange);
};

// Usa la misma media query que los estilos, sin el retraso de useScreenSize:
// así el contenido y el CSS cambian en el mismo cuadro al cruzar el ancho.
const useIsMobile = (): boolean =>
	useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches);

export default useIsMobile;
