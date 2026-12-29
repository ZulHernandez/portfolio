import type { ReactNode } from "react";

import CoIcon from "../io/CoIcon";

// Cada canal en uso, dibujado en HTML junto a su captura real. Los textos son de
// ejemplo y se quedan en español en los dos idiomas, como la herramienta.

const OPTIONS = [
	{ angle: "Precio", copy: "Probarte lentes no cuesta nada. Enamorarte es otra cosa." },
	{ angle: "Estilo", copy: "Tu cara ya tiene estilo. Preséntale unos lentes nuevos." },
	{ angle: "Beneficio", copy: "Entra a tu Templo, pruébate todos y sal viendo mejor." },
	{ angle: "Urgencia", copy: "Tus próximos lentes te esperan. No los dejes en visto." },
];

// Va entre asteriscos lo que la fórmula cambió respecto a México.
const SHEET = [
	["Tus lentes te esperan, #cuatroojos", "Tus *gafas* te esperan, #cuatroojos", "Tus lentes te esperan, *#piti*"],
	["Lentes nuevos, #cuatroojos felices", "*Gafas nuevas*, #cuatroojos felices", "Lentes nuevos, *#piti* felices"],
	["#cuatroojos, hoy se estrenan lentes", "#cuatroojos, hoy se estrenan *gafas*", "*#piti*, hoy se estrenan lentes"],
	["Un Templo lleno de lentes para #cuatroojos", "Un Templo lleno de *gafas* para #cuatroojos", "Un Templo lleno de lentes para *#piti*"],
];

/** Resalta lo que va entre asteriscos. */
const highlight = (text: string): ReactNode[] =>
	text.split("*").map((part, index) => (index % 2 ? <mark key={index}>{part}</mark> : part));

const SlackScene = () => (
	<div className="topito-chat">
		<p className="topito-chat__ask">Topito, dame un copy para invitar a probarse los lentes nuevos</p>
		<strong>Topito Writer</strong>
		<ol>
			{OPTIONS.map(({ angle, copy }) => (
				<li key={angle}>
					<em>{angle}</em>
					<span>{copy}</span>
					<CoIcon name="thumb_up" size="1.8rem" />
				</li>
			))}
		</ol>
	</div>
);

const FRAMES = [
	{ name: "Antes", copy: "Ya puedes recojer tus lentes en la tienda mas cercana", button: "Aceptar" },
	{ name: "Con Topito", copy: "Tus lentes nuevos te esperan en tu Templo más cercano", button: "¡Voy por ellos!" },
];

const FigmaScene = () => (
	<div className="topito-canvas">
		{FRAMES.map(({ name, copy, button }) => (
			<div key={name} className="topito-canvas__frame">
				<em>{name}</em>
				<div>
					<CoIcon name="eyeglasses" size="7rem" />
					<p>{copy}</p>
					<span>{button}</span>
				</div>
			</div>
		))}
	</div>
);

const WorkspaceScene = () => (
	<div className="topito-sheet">
		<p>
			<i>fx</i>=TOPITO_TROPICALIZAR(…)
		</p>
		<table>
			<thead>
				<tr>
					<th />
					<th>México</th>
					<th>Colombia</th>
					<th>Chile</th>
				</tr>
			</thead>
			<tbody>
				{SHEET.map((row, index) => (
					<tr key={row[0]}>
						<th>{index + 1}</th>
						{row.map((cell) => (
							<td key={cell}>{highlight(cell)}</td>
						))}
					</tr>
				))}
			</tbody>
		</table>
	</div>
);

const SCENES = { slack: SlackScene, figma: FigmaScene, workspace: WorkspaceScene };

const CoEscena = ({ tool }: { tool: keyof typeof SCENES }) => {
	const Scene = SCENES[tool];
	return (
		<div className="topito-scene" aria-hidden="true">
			<Scene />
		</div>
	);
};

export default CoEscena;
