import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import arrow from "../../assets/imgs/vectores/keyboard_arrow_down.svg";

interface CoNavIndexProps {
	/** Nombre de la sección que se está viendo. */
	current: string;
	children: ReactNode;
}

// Índice desplegable de los casos en celular. Se cierra al elegir una sección,
// al tocar fuera y con Escape.
const CoNavIndex = ({ current, children }: CoNavIndexProps) => {
	const { t } = useTranslation();
	const [open, setOpen] = useState(false);
	const rootRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!open) return;
		const onPointer = ({ target }: PointerEvent) => {
			if (!rootRef.current?.contains(target as Node)) setOpen(false);
		};
		const onKey = ({ key }: KeyboardEvent) => {
			if (key === "Escape") setOpen(false);
		};
		document.addEventListener("pointerdown", onPointer);
		document.addEventListener("keydown", onKey);
		return () => {
			document.removeEventListener("pointerdown", onPointer);
			document.removeEventListener("keydown", onKey);
		};
	}, [open]);

	return (
		<div className="nav-index" ref={rootRef}>
			<button
				type="button"
				className="nav-index__toggle"
				aria-expanded={open}
				aria-label={t("caseStudy.indexAlt", { section: current })}
				onClick={() => setOpen(!open)}
			>
				<span>{current}</span>
				<img src={arrow} alt="" style={{ transform: open ? "scaleY(-1)" : undefined }} />
			</button>
			{open && (
				<div className="nav-index__list" onClick={() => setOpen(false)}>
					{children}
				</div>
			)}
		</div>
	);
};

export default CoNavIndex;
