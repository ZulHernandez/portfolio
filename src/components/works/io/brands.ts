import logoBf from "../../../assets/imgs/works/io/logo-bf.svg";
import logoBv from "../../../assets/imgs/works/io/logo-bv.svg";
import logoGalileo from "../../../assets/imgs/works/io/logo-galileo.svg";
import billie from "../../../assets/imgs/works/io/billie.webp";
import rivera from "../../../assets/imgs/works/io/rivera.webp";
import bingo from "../../../assets/imgs/works/io/bingo.webp";
import solitario from "../../../assets/imgs/works/io/solitario.webp";

export type BrandSlug = "bf" | "bv" | "galileo";

interface Product {
	name: string;
	color?: string;
	price: string;
	photo: string;
	swatches: string[];
	isNew?: boolean;
}

interface Brand {
	name: string;
	logo: string;
	/** Fuente abierta parecida a la de la marca, para no publicar las suyas. */
	font: string;
	products: Product[];
}

// Modelos, colores y precios de las tiendas en línea (diciembre de 2026).
export const BRANDS: Record<BrandSlug, Brand> = {
	bf: {
		name: "Ben & Frank",
		logo: logoBf,
		font: "Hanken Grotesk",
		products: [
			{
				name: "Rivera Reform",
				color: "Cacao",
				price: "$2590",
				photo: rivera,
				swatches: ["#2b2628", "#7f8a6c", "#f3b6a4"],
				isNew: true,
			},
			{
				name: "Billie Reform",
				color: "Cacao",
				price: "$2590",
				photo: billie,
				swatches: ["#2b2628", "#a9c4bb", "#4c5a78", "#b9a04a", "#4a3a34", "#41597c"],
			},
		],
	},
	bv: {
		name: "Bombavista",
		logo: logoBv,
		font: "Manrope",
		products: [
			{ name: "Bingo", color: "Zapote", price: "$990", photo: bingo, swatches: ["#1c1c1c"], isNew: true },
			{ name: "Solitario", color: "Zapote", price: "$990", photo: solitario, swatches: ["#1c1c1c"], isNew: true },
		],
	},
	galileo: {
		name: "Galileo",
		logo: logoGalileo,
		font: "Lato",
		products: [
			{ name: "Billie Reform", price: "$2590", photo: billie, swatches: [] },
			{ name: "Bingo", price: "$990", photo: bingo, swatches: [] },
		],
	},
};

export const BRAND_SLUGS = Object.keys(BRANDS) as BrandSlug[];
