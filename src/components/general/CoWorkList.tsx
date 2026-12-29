import CoWorkCard from "./CoWorkCard";
import useIsMobile from "../context/useIsMobile";
import type { TrabajoItem } from "../../types";

interface CoWorkListProps {
	trabajos: TrabajoItem[];
	activeTag?: string;
}

// Envoltura responsive + listado de CoWorkCard. Compartida entre Home y Works
// (antes cada página tenía su propia copia del wrapper "work-list").
const CoWorkList = ({ trabajos, activeTag }: CoWorkListProps) => {
	const isMobile = useIsMobile();

	return (
		<div
			className="work-list"
			style={{
				flexDirection: isMobile ? "column" : "row",
				flexWrap: isMobile ? "nowrap" : "wrap",
			}}
		>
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
