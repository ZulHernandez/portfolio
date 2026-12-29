import type { CSSProperties } from "react";

// Íconos de Google Material Symbols (400, outlined). Se pintan con el color del
// texto que los rodea, por eso van como máscara y no como <img>.
const files = import.meta.glob<string>("../../../assets/imgs/works/io/icons/*.svg", {
	eager: true,
	import: "default",
});

const CoIcon = ({ name, size = "3.2rem" }: { name: string; size?: string }) => {
	const url = `url("${files[`../../../assets/imgs/works/io/icons/${name}.svg`]}")`;

	return (
		<i
			className="io-icon"
			aria-hidden="true"
			style={{ width: size, height: size, maskImage: url, WebkitMaskImage: url } as CSSProperties}
		/>
	);
};

export default CoIcon;
