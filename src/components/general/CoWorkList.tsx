import CoWorkCard from "./CoWorkCard";
import type { TrabajoItem } from "../../types";

interface CoWorkListProps {
	trabajos: TrabajoItem[];
	activeTag?: string;
}

// Cuadrícula responsive (ver fnWorkGrid en _mixins.scss) + listado de CoWorkCard. Compartida entre Home y Works
// (antes cada página tenía su propia copia del wrapper "work-list").
const CoWorkList = ({ trabajos, activeTag }: CoWorkListProps) => {
	return (
		<div className="work-list">
			{trabajos.map((trabajo, index) => (
				<CoWorkCard
					key={index}
					trabajo={trabajo}
					index={index}
					activeTag={activeTag}
				/>
			))}
		</div>
	);
};

export default CoWorkList;
