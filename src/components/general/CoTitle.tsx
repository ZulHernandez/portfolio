import type { ReactNode } from "react";

interface CoTitleProps {
	titles: ReactNode;
	/** "h1" en el título principal de la página; "h2" en el de cada sección. */
	as?: "h1" | "h2";
}

const CoTitle = ({ titles, as: Heading = "h2" }: CoTitleProps) => {
	return (
		<div className="div-title">
			<Heading>{titles}</Heading>
		</div>
	);
};

export default CoTitle;
