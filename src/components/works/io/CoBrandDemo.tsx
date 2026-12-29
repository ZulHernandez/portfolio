import { useState } from "react";
import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";

import CoIcon from "./CoIcon";
import { BRANDS, BRAND_SLUGS } from "./brands";
import type { BrandSlug } from "./brands";

// Los valores salen de la colección "Semantics" del Figma de IO: cada marca es
// un modo, y la primitiva es a la que apunta la variable en ese modo. Son las
// variables que usa el componente product-card.
interface TokenValue {
	value: string;
	primitive: string;
}

const same = (value: string, primitive: string): Record<BrandSlug, TokenValue> => ({
	bf: { value, primitive },
	bv: { value, primitive },
	galileo: { value, primitive },
});

const TOKENS = {
	"Global/Color/surface": {
		bf: { value: "#ffffff", primitive: "Color/Neutral/0" },
		bv: { value: "#f3f3f3", primitive: "Color/BV/Secondary/500" },
		galileo: { value: "#ffffff", primitive: "Color/Neutral/0" },
	},
	"Cards/Product/Color/icon-color": {
		bf: { value: "#202020", primitive: "Color/BF/Primary/500" },
		bv: { value: "#0040f2", primitive: "Color/BV/Primary/500" },
		galileo: { value: "#4881d0", primitive: "Color/GALILEO/Primary/500" },
	},
	"Text/font-family": {
		bf: { value: "Aa", primitive: "BF/font-face" },
		bv: { value: "Aa", primitive: "BV/font-face" },
		galileo: { value: "Aa", primitive: "GALILEO/font-face" },
	},
	"Cards/Product/Color/text-color": same("#333333", "Color/Neutral/500"),
	"Cards/Product/Color/bg-color": same("#ffffff", "Color/Neutral/0"),
	"Cards/Product/Dimensions/Complete/border-radius": same("20px", "Radius/20"),
} satisfies Record<string, Record<BrandSlug, TokenValue>>;

type TokenName = keyof typeof TOKENS;
const TOKEN_NAMES = Object.keys(TOKENS) as TokenName[];

const isShared = (name: TokenName) =>
	new Set(BRAND_SLUGS.map((slug) => TOKENS[name][slug].primitive)).size === 1;

const FLAGS: Partial<Record<BrandSlug, string>> = { bf: "¡Nuevos!", bv: "¡Nuevo! ✨" };
const BUTTONS: Partial<Record<BrandSlug, string>> = { bv: "Comprar", galileo: "Seleccionar" };

const CoBrandDemo = () => {
	const { t } = useTranslation();
	const [brand, setBrand] = useState<BrandSlug>("bf");
	const { name, logo, font, products } = BRANDS[brand];
	const value = (token: TokenName) => TOKENS[token][brand].value;

	return (
		<div className="brand-demo">
			<div className="activa-tab-switcher" role="group" aria-label={t("io.demo.tabsLabel")}>
				{BRAND_SLUGS.map((slug) => (
					<button
						key={slug}
						type="button"
						className={`activa-tab-switcher__pill${brand === slug ? " is-active" : ""}`}
						onClick={() => setBrand(slug)}
						aria-pressed={brand === slug}
					>
						<span>{BRANDS[slug].name}</span>
					</button>
				))}
			</div>
			<div className="brand-demo__body">
				<div
					className={`brand-demo__store is-${brand}`}
					style={
						{
							backgroundColor: value("Global/Color/surface"),
							color: value("Cards/Product/Color/text-color"),
							"--accent": value("Cards/Product/Color/icon-color"),
							"--font": `"${font}"`,
						} as CSSProperties
					}
					lang="es"
				>
					<div className="brand-demo__bar">
						<img src={logo} alt={name} />
					</div>
					<div className="brand-demo__products">
						{products.map((product) => (
							<div
								className="brand-demo__card"
								key={product.name}
								style={{
									backgroundColor: value("Cards/Product/Color/bg-color"),
									borderRadius: value("Cards/Product/Dimensions/Complete/border-radius"),
								}}
							>
								<div className="brand-demo__top">
									{product.isNew && <span className="brand-demo__flag">{FLAGS[brand]}</span>}
									{brand !== "galileo" && <CoIcon name="favorite" size="26px" />}
								</div>
								<img loading="lazy" src={product.photo} alt="" />
								<div className="brand-demo__info">
									<strong>
										{product.name}
										{brand === "bv" && <span> / {product.color}</span>}
									</strong>
									<span className="brand-demo__price">{product.price}</span>
									{brand === "bf" && <span className="brand-demo__color">{product.color}</span>}
									{product.swatches.length > 0 && (
										<div className="brand-demo__swatches">
											{product.swatches.map((swatch) => (
												<i key={swatch} style={{ backgroundColor: swatch }} />
											))}
										</div>
									)}
									{BUTTONS[brand] && <span className="brand-demo__button">{BUTTONS[brand]}</span>}
								</div>
							</div>
						))}
					</div>
				</div>
				<ul className="brand-demo__tokens">
					{TOKEN_NAMES.map((token) => {
						const { value: raw, primitive }: TokenValue = TOKENS[token][brand];
						return (
							<li key={token} className={isShared(token) ? "is-shared" : ""}>
								<code>{token}</code>
								<div>
									{raw.startsWith("#") ? (
										<i style={{ backgroundColor: raw }} />
									) : (
										<b style={{ fontFamily: raw === "Aa" ? font : undefined }}>{raw}</b>
									)}
									<code>{primitive}</code>
									{isShared(token) && <em>{t("io.demo.sharedTag")}</em>}
								</div>
							</li>
						);
					})}
				</ul>
			</div>
			<small>{t("io.demo.note")}</small>
		</div>
	);
};

export default CoBrandDemo;
