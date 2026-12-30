// Ancho máximo (inclusive) del diseño de celular. Debe ser igual al del mixin
// `mobile` en styles/partials/_mixins.scss; breakpoints.test.ts lo comprueba.
export const MOBILE_BREAKPOINT = 860;

// Margen lateral de la página en celular, en px. Debe dar lo mismo que $mobile-side
// en styles/partials/_variables.scss; breakpoints.test.ts lo comprueba.
export const MOBILE_SIDE = { min: 20, max: 48, from: 480, slope: 0.074 };

export const mobileSide = (width: number): number =>
	Math.min(
		MOBILE_SIDE.max,
		Math.max(MOBILE_SIDE.min, MOBILE_SIDE.min + (width - MOBILE_SIDE.from) * MOBILE_SIDE.slope),
	);
