interface CoDotsProps {
	total: number;
	/** Cuántos puntos, desde el primero, van en rosa. */
	filled: number;
	columns: number;
	label: string;
}

/** Un punto por cada elemento contado; se acomodan por columnas o por filas. */
const CoDots = ({ total, filled, columns, label }: CoDotsProps) => {
	const rows = Math.ceil(total / columns);
	const wide = columns > rows;
	const dots = (from: number, to: number) => {
		let path = "";
		for (let i = from; i < to; i++) {
			// En las tramas anchas la división queda vertical, como en una barra.
			const x = wide ? Math.floor(i / rows) : i % columns;
			const y = wide ? i % rows : Math.floor(i / columns);
			path += `M${x + 0.15} ${y + 0.5}a.35 .35 0 1 0 .7 0a.35 .35 0 1 0-.7 0`;
		}
		return path;
	};

	return (
		<svg className="io-dots" viewBox={`0 0 ${columns} ${rows}`} role="img" aria-label={label}>
			<path className="io-dots__on" d={dots(0, filled)} />
			<path className="io-dots__off" d={dots(filled, total)} />
		</svg>
	);
};

export default CoDots;
