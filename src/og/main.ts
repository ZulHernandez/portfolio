// Plantilla de las miniaturas que se ven al compartir un link. No forma parte
// del sitio: solo la abre scripts/generate-og.mjs, que llama a renderCard() y
// toma una foto por página. Los textos salen de works.json y de las
// traducciones, y las portadas, del mismo visor 3D del sitio.
import worksData from "../../public/data/works.json";
import perfil from "../assets/imgs/home/perfil.webp";
import { WORK_ASSETS } from "../components/context/worksAssets";
import i18n from "../i18n";
import type { WorkEntry } from "../types";
import { createPs1Scene } from "../utils/ps1Scene";

const COVER_SIZE = 530;
const MOSAIC_ROWS = 6;
const MOSAIC_OFFSETS = [-120, -47, -120];
const TITLE_SIZE = { max: 76, min: 34 };

const works: WorkEntry[] = worksData.works;
const t = (key: string) => i18n.t(key, { lng: "en" });

const el = (tag: string, className = "", ...children: (Node | string)[]) => {
	const node = document.createElement(tag);
	node.className = className;
	node.append(...children);
	return node;
};

/** "My *works*" -> la parte entre asteriscos va en cursiva. */
const emphasized = (text: string) =>
	text.split("*").map((part, index) => (index % 2 ? el("i", "", part) : part));

const image = async (src: string, className = "") => {
	const img = new Image();
	img.className = className;
	img.src = src;
	await img.decode();
	return img;
};

const covers = new Map<string, Promise<string>>();

const renderCover = async (slug: string) => {
	const assets = WORK_ASSETS[slug];
	if (!assets) throw new Error(`Falta "${slug}" en worksAssets.ts.`);
	if (!assets.model) return assets.cover;

	const canvas = document.createElement("canvas");
	canvas.style.cssText = `position: absolute; width: ${COVER_SIZE}px; height: ${COVER_SIZE}px`;
	document.body.append(canvas);
	// Sin giro automático, el visor queda en su vista inicial y con el grano fijo.
	const scene = await createPs1Scene(canvas, { ...assets.model, autoRotate: false });
	const large = document.createElement("canvas");
	large.width = large.height = COVER_SIZE;
	const context = large.getContext("2d")!;
	context.imageSmoothingEnabled = false;
	context.drawImage(canvas, 0, 0, COVER_SIZE, COVER_SIZE);
	canvas.remove();
	scene.dispose();
	return large.toDataURL();
};

const getCover = (slug: string) => {
	if (!covers.has(slug)) covers.set(slug, renderCover(slug));
	return covers.get(slug)!;
};

const profileCard = async (title: string, subtitle: string) => [
	await image(perfil, "photo"),
	el("div", "text", el("h2", "", ...emphasized(title)), el("h1", "", "Saúl Hernández"), el("p", "", subtitle)),
];

const worksCard = async () => {
	const mosaic = el("div", "mosaic");
	for (const [column, offset] of MOSAIC_OFFSETS.entries()) {
		const tiles = el("div");
		tiles.style.marginTop = `${offset}px`;
		// Cada columna empieza en otro proyecto para que no queden iguales juntos.
		const start = column * Math.max(1, Math.floor(works.length / MOSAIC_OFFSETS.length));
		for (let row = 0; row < MOSAIC_ROWS; row++) {
			tiles.append(await image(await getCover(works[(start + row) % works.length].slug)));
		}
		mosaic.append(tiles);
	}
	return [
		mosaic,
		el("div", "text", el("h1", "", ...emphasized(t("og.works.title"))), el("p", "", t("og.works.subtitle"))),
	];
};

const projectCard = async ({ slug, title, highlight, description, tags }: WorkEntry) => {
	const text = highlight ? title.en.replace(highlight, `*${highlight}*`) : title.en;
	return [
		await image(await getCover(slug), "cover"),
		el("div", "project", el("h1", "", ...emphasized(text)), el("p", "", description.en)),
		el("div", "tags", ...tags.en.map((tag) => el("span", "", tag))),
	];
};

/** Achica el título hasta que el texto quepa arriba de las etiquetas. */
const fitProject = () => {
	const block = document.querySelector<HTMLElement>(".project");
	const tags = document.querySelector(".tags");
	if (!block || !tags) return;
	const title = block.querySelector("h1")!;
	const limit = tags.getBoundingClientRect().top - 24;
	for (let size = TITLE_SIZE.max; size >= TITLE_SIZE.min; size -= 2) {
		title.style.fontSize = `${size}px`;
		// Una palabra que no cabe completa también obliga a achicar.
		title.style.overflowWrap = size > TITLE_SIZE.min ? "normal" : "break-word";
		if (block.getBoundingClientRect().bottom <= limit && title.scrollWidth <= block.clientWidth) return;
	}
	throw new Error(`El título o la descripción no caben en la miniatura: "${title.textContent}".`);
};

const cards: Record<string, () => Promise<Node[]>> = {
	home: () => profileCard(t("og.home.title"), t("home.hola.positioningTitle")),
	resume: () => profileCard(t("og.resume.title"), t("home.hola.positioningTitle")),
	about: () => profileCard(t("og.about.title"), t("og.about.subtitle")),
	works: worksCard,
};

declare global {
	interface Window {
		renderCard: (key: string) => Promise<void>;
	}
}

window.renderCard = async (key) => {
	const work = works.find(({ slug }) => slug === key);
	const nodes = await (work ? projectCard(work) : cards[key]());
	document.body.replaceChildren(...nodes);
	await document.fonts.ready;
	fitProject();
};
