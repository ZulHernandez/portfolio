import sign from "/sign.svg";
import signGrey from "/Greysign.svg";
import menu from "../../assets/imgs/vectores/menu.svg";

import { Link, useLocation } from "react-router-dom";
import { useContext, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { NavigationContext } from "../context/NavigationContext";
import useIsMobile from "../context/useIsMobile";
import CoLanguageSwitch from "./CoLanguageSwitch";
import { isActiveLink } from "../../utils/navigation";
import { goToSection } from "../../utils/scroll";
import redes from "../context/varRedes";

interface Opcion {
	id: number;
	key: string;
	icon: [string, string] | null;
	link: string;
}

const opciones: Opcion[] = [
	{ id: 1, key: "home", icon: [sign, signGrey], link: "/" },
	{ id: 2, key: "works", icon: null, link: "/works" },
	{ id: 3, key: "resume", icon: null, link: "/resume" },
	{ id: 4, key: "about", icon: null, link: "/about-me" },
];

//* Componente del header
const CoNav = () => {
	const { ruta, amplio, setAmplio, setIndexSlot } = useContext(NavigationContext);
	const { t } = useTranslation();
	const { search } = useLocation();
	const isMobile = useIsMobile();

	// Al pasar a escritorio se cierra, para que no reaparezca abierto al volver.
	useEffect(() => {
		if (!isMobile) setAmplio(false);
	}, [isMobile, setAmplio]);

	const links = opciones.map(({ id, key, icon, link }) => {
		const active = isActiveLink(ruta, link);
		return (
			<Link to={link} key={id} aria-current={active ? "page" : undefined}>
				{icon ? (
					<img src={active ? icon[0] : icon[1]} alt={t(`nav.${key}`)} />
				) : (
					<span className={active ? "active" : ""}>{t(`nav.${key}`)}</span>
				)}
			</Link>
		);
	});

	// Todas las páginas cierran con la sección de contacto, menos la de error
	// (sin `ruta`), que lleva a la de Home.
	const contactId = t("home.anchors.conozca.id");
	links.push(
		<Link
			key="contact"
			to={ruta ? { search, hash: contactId } : { pathname: "/", hash: contactId }}
			onClick={() => {
				setAmplio(false);
				if (ruta) goToSection(contactId);
			}}
		>
			<span>{t("nav.contact")}</span>
		</Link>
	);

	if (!isMobile) {
		return (
			<div className="nav-header">
				<div className="nav-header__links">
					{links}
				</div>
				<CoLanguageSwitch />
			</div>
		);
	} else {
		return (
			<div
				className="nav-header"
				style={{
					height: amplio ? "100vh" : "min-content",
				}}
			>
				<div className="nav-header__sup">
					<button
						type="button"
						aria-expanded={amplio}
						aria-label={t("nav.menuAlt")}
						onClick={() => {
							setAmplio(!amplio);
						}}
						style={{
							background: "none",
							border: "none",
							padding: 0,
							cursor: "pointer",
						}}
					>
						<img
							id="menu"
							style={{ transform: amplio ? "scaleY(-1)" : "scaleY(1)" }}
							src={menu}
							alt=""
						/>
					</button>
					<div className="nav-header__index" ref={setIndexSlot} />
					<CoLanguageSwitch />
				</div>
				<div
					className="nav-header__links"
					style={{
						display: amplio ? "flex" : "none",
						paddingBottom: amplio ? "50px" : "20px",
					}}
				>
					<div className="nav-header__links--text">
						{links}
					</div>
					<div className="contact-card__redes">
						{redes.map((red, index) => (
							<a key={index} href={red.url} className="contact-card__link">
								<div className="contact-card__redes">
									<img loading="lazy" src={red.icon} alt={red.text} />
								</div>
							</a>
						))}
					</div>
				</div>
			</div>
		);
	}
};

export default CoNav;
