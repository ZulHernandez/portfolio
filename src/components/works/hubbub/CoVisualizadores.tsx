import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoLoopVideo from "../../general/CoLoopVideo";

import g1 from "../../../assets/imgs/works/hubbub/gifs/g1.mp4";
import g1Poster from "../../../assets/imgs/works/hubbub/gifs/g1-poster.webp";
import g2 from "../../../assets/imgs/works/hubbub/gifs/g2.mp4";
import g2Poster from "../../../assets/imgs/works/hubbub/gifs/g2-poster.webp";
import g3 from "../../../assets/imgs/works/hubbub/gifs/g3.mp4";
import g3Poster from "../../../assets/imgs/works/hubbub/gifs/g3-poster.webp";
import g4 from "../../../assets/imgs/works/hubbub/gifs/g4.mp4";
import g4Poster from "../../../assets/imgs/works/hubbub/gifs/g4-poster.webp";
import g5 from "../../../assets/imgs/works/hubbub/gifs/g5.mp4";
import g5Poster from "../../../assets/imgs/works/hubbub/gifs/g5-poster.webp";
import g6 from "../../../assets/imgs/works/hubbub/gifs/g6.mp4";
import g6Poster from "../../../assets/imgs/works/hubbub/gifs/g6-poster.webp";
import g7 from "../../../assets/imgs/works/hubbub/gifs/g7.mp4";
import g7Poster from "../../../assets/imgs/works/hubbub/gifs/g7-poster.webp";
import g8 from "../../../assets/imgs/works/hubbub/gifs/g8.mp4";
import g8Poster from "../../../assets/imgs/works/hubbub/gifs/g8-poster.webp";
import g9 from "../../../assets/imgs/works/hubbub/gifs/g9.mp4";
import g9Poster from "../../../assets/imgs/works/hubbub/gifs/g9-poster.webp";

const SKETCHES = [
	{ src: g1, poster: g1Poster, label: "Sketch 1" },
	{ src: g2, poster: g2Poster, label: "Sketch 2" },
	{ src: g3, poster: g3Poster, label: "Sketch 3" },
	{ src: g4, poster: g4Poster, label: "Sketch 4" },
	{ src: g5, poster: g5Poster, label: "Sketch 5" },
	{ src: g6, poster: g6Poster, label: "Sketch 6" },
	{ src: g7, poster: g7Poster, label: "Sketch 7" },
	{ src: g8, poster: g8Poster, label: "Sketch 8" },
	{ src: g9, poster: g9Poster, label: "Sketch 9" },
];

// El resultado del proyecto, antes de contar el proceso.
const CoVisualizadores = () => {
	const { t } = useTranslation();

	return (
		<div id={t("hubbub.anchors.viz.id")} className="container-fluid">
			<CoTitle titles={t("hubbub.viz.title")} />
			<span className="text-normal">{t("hubbub.viz.intro")}</span>
			<div id="sketches" className="sketches">
				<CoLoopVideo {...SKETCHES[8]} className="sketch-full" />
				<div className="sketch-row1">
					{SKETCHES.slice(0, 3).map((sketch) => (
						<CoLoopVideo key={sketch.src} {...sketch} />
					))}
				</div>
				<div className="sketch-row2">
					{SKETCHES.slice(3, 8).map((sketch) => (
						<CoLoopVideo key={sketch.src} {...sketch} />
					))}
				</div>
			</div>
			<div id="sketches-mov" className="sketches">
				<CoLoopVideo {...SKETCHES[8]} className="sketch-full" />
				{SKETCHES.slice(0, 8).map((sketch) => (
					<CoLoopVideo key={sketch.src} {...sketch} />
				))}
			</div>
		</div>
	);
};

export default CoVisualizadores;
