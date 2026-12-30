import { useContext } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { NavigationContext } from "../context/NavigationContext";
import useActiveSection from "../context/useActiveSection";
import { goToSection } from "../../utils/scroll";
import CoNavIndex from "./CoNavIndex";

export interface Ancla {
	id: string;
	text: string;
}

interface CoNavLeftProps {
	anclas: Ancla[];
}

// Índice de la página: al costado en escritorio. En celular solo lo llevan los
// casos, que son largos, y va dentro del header (ver indexSlot en CoNav).
const CoNavLeft = ({ anclas }: CoNavLeftProps) => {
	const { ruta, amplio, indexSlot } = useContext(NavigationContext);
	const { search } = useLocation();
	const active = useActiveSection(anclas.map(({ id }) => id));

	const links = anclas.map(({ id, text }, index) => (
		<Link
			key={id}
			to={{ search, hash: id }}
			aria-current={index === active ? "location" : undefined}
			onClick={() => goToSection(id)}
		>
			<span className="text-normal">{text}</span>
		</Link>
	));

	return (
		<>
			<div className="nav-left">{links}</div>
			{indexSlot &&
				!amplio &&
				ruta.startsWith("/works/") &&
				createPortal(<CoNavIndex current={anclas[active].text}>{links}</CoNavIndex>, indexSlot)}
		</>
	);
};

export default CoNavLeft;
