import { Outlet, useLocation } from "react-router-dom";
import CoCaseEnd from "../../components/works/CoCaseEnd";

// Envuelve las páginas de caso (/works/<slug>) para que todas cierren igual.
const RoCase = () => {
	const slug = useLocation().pathname.split("/")[2];

	return (
		<>
			<Outlet />
			<CoCaseEnd slug={slug} />
		</>
	);
};

export default RoCase;
