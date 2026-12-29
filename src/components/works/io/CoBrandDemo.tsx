import { useState } from "react";
import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";

// Los valores salen de la colección "Semantics" del Figma de IO: cada marca es
// un modo, y la primitiva es a la que apunta la variable en ese modo.
type BrandSlug = "bf" | "bv" | "galileo";

interface TokenValue {
	value: string;
	primitive: string;
}

const BRANDS: Record<BrandSlug, { name: string; accent: string; headline: string; cta: string }> = {
	bf: {
		name: "Ben & Frank",
		accent: "#202020",
		headline: "La vida es muy corta para verla borrosa.",
		cta: "¡Yo quiero!",
	},
	bv: {
		name: "Bombavista",
		accent: "#0040f2",
		headline: "Lentes todo incluido.",
		cta: "¡Quiero estrenar!",
	},
	galileo: {
		name: "Galileo",
		accent: "#4881d0",
		headline: "Selecciona el armazón.",
		cta: "Guardar",
	},
};

const BRAND_SLUGS = Object.keys(BRANDS) as BrandSlug[];

const TOKENS = {
	"Button/Primary/Color/Normal/bg-color": {
		bf: { value: "#202020", primitive: "Color/BF/Primary/500" },
		bv: { value: "#0040f2", primitive: "Color/BV/Primary/500" },
		galileo: { value: "#4881d0", primitive: "Color/GALILEO/Primary/500" },
	},
	"Global/Color/surface": {
		bf: { value: "#ffffff", primitive: "Color/Neutral/0" },
		bv: { value: "#f3f3f3", primitive: "Color/BV/Secondary/500" },
		galileo: { value: "#ffffff", primitive: "Color/Neutral/0" },
	},
	"Global/Color/price": {
		bf: { value: "#bb2415", primitive: "Color/BF/Status/Error/500" },
		bv: { value: "#ff4969", primitive: "Color/BV/Auxiliary/Red/500" },
		galileo: { value: "#cc0000", primitive: "Color/GALILEO/Status/Error/500" },
	},
	"Flag/Colors/News/text-color": {
		bf: { value: "#57756f", primitive: "Color/BF/Auxiliary/Green/800" },
		bv: { value: "#0040f2", primitive: "Color/BV/Primary/500" },
		galileo: { value: "#006035", primitive: "Color/GALILEO/Auxiliary/Green/800" },
	},
	"Flag/Dimensions/border-radius": {
		bf: { value: "4px", primitive: "Radius/4" },
		bv: { value: "8px", primitive: "Radius/8" },
		galileo: { value: "4px", primitive: "Radius/4" },
	},
	"Button/Primary/Dimensions/Medium/border-radius": {
		bf: { value: "32px", primitive: "Radius/32" },
		bv: { value: "32px", primitive: "Radius/32" },
		galileo: { value: "32px", primitive: "Radius/32" },
	},
} satisfies Record<string, Record<BrandSlug, TokenValue>>;

type TokenName = keyof typeof TOKENS;
const TOKEN_NAMES = Object.keys(TOKENS) as TokenName[];

/** Partes de la etiqueta que la tarjeta usa y la tabla no muestra. */
const FLAG: Record<BrandSlug, { background: string; border: string; padding: string }> = {
	bf: { background: "#d3ece7", border: "transparent", padding: "4px 8px" },
	bv: { background: "transparent", border: "#0040f2", padding: "8px 16px" },
	galileo: { background: "#8adab6", border: "transparent", padding: "4px 8px" },
};

const isShared = (name: TokenName) =>
	new Set(BRAND_SLUGS.map((slug) => TOKENS[name][slug].primitive)).size === 1;

const CoBrandDemo = () => {
	const { t } = useTranslation();
	const [brand, setBrand] = useState<BrandSlug>("bf");
	const { headline, cta } = BRANDS[brand];
	const value = (name: TokenName) => TOKENS[name][brand].value;
	const accent = value("Button/Primary/Color/Normal/bg-color");

	return (
		<div className="brand-demo">
			<span className="text-normal">{t("io.demo.hint")}</span>
			<div className="handoff-flow__tabs" role="group" aria-label={t("io.demo.tabsLabel")}>
				{BRAND_SLUGS.map((slug) => (
					<button
						key={slug}
						type="button"
						className={`handoff-flow__tab ${brand === slug ? "active" : ""}`}
						style={{ "--tab-accent": BRANDS[slug].accent } as CSSProperties}
						onClick={() => setBrand(slug)}
						aria-pressed={brand === slug}
					>
						{BRANDS[slug].name}
					</button>
				))}
			</div>
			<div className="brand-demo__body">
				<div className="brand-demo__stage" style={{ backgroundColor: value("Global/Color/surface") }}>
					<div className="brand-demo__card" lang="es">
						<span
							className="brand-demo__flag"
							style={{
								color: value("Flag/Colors/News/text-color"),
								backgroundColor: FLAG[brand].background,
								borderColor: FLAG[brand].border,
								padding: FLAG[brand].padding,
								borderRadius: value("Flag/Dimensions/border-radius"),
							}}
						>
							{t("io.demo.flag")}
						</span>
						<svg viewBox="0 0 200 80" fill="none" stroke={accent} strokeWidth="6" aria-hidden="true">
							<circle cx="58" cy="42" r="28" />
							<circle cx="142" cy="42" r="28" />
							<path d="M86 38c8-8 20-8 28 0M30 36 12 28M170 36l18-8" strokeLinecap="round" />
						</svg>
						<strong>{headline}</strong>
						<div className="brand-demo__info">
							<span>{t("io.demo.model")}</span>
							<span style={{ color: value("Global/Color/price") }}>$1234</span>
						</div>
						<span
							className="brand-demo__button"
							style={{
								backgroundColor: accent,
								borderRadius: value("Button/Primary/Dimensions/Medium/border-radius"),
							}}
						>
							{cta}
						</span>
					</div>
				</div>
				<table className="brand-demo__tokens">
					<thead>
						<tr>
							<th scope="col">{t("io.demo.token")}</th>
							<th scope="col">{t("io.demo.primitive")}</th>
						</tr>
					</thead>
					<tbody>
						{TOKEN_NAMES.map((name) => {
							const token: TokenValue = TOKENS[name][brand];
							return (
								<tr key={name}>
									<td>
										<code>{name}</code>
									</td>
									<td>
										<div>
											{token.value.startsWith("#") && <i style={{ backgroundColor: token.value }} />}
											<code>{token.primitive}</code>
											{isShared(name) && <em>{t("io.demo.sharedTag")}</em>}
										</div>
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
			<small>{t("io.demo.note")}</small>
		</div>
	);
};

export default CoBrandDemo;
