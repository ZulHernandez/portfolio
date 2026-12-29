import { useTranslation } from "react-i18next";

import CoTitle from "../../general/CoTitle";
import CoCards from "./CoCards";
import type { CardText } from "./CoCards";

// Fragmento real de la guía de Button; las guías del sistema están en inglés.
const GUIDE = `# Button

Use when the user commits an action:
submit, add to cart, continue.
Avoid when navigating to another page.

- One primary button per view.
- Labels are verbs in sentence case.
- A11y: native <button>, visible focus
  ring, target ≥ 44px.`;

const CoClaude = () => {
	const { t } = useTranslation();

	return (
		<div id={t("io.anchors.claude.id")} className="container-fluid">
			<CoTitle titles={t("io.claude.title")} />
			<h3 className="io-lead">{t("io.claude.lead")}</h3>
			<span className="text-normal">{t("io.claude.body")}</span>
			<CoCards cards={t("io.claude.tasks", { returnObjects: true }) as CardText[]} />
			<div className="io-columns">
				<div>
					<p className="text-normal">{t("io.claude.guides")}</p>
					<pre className="io-guide" lang="en">
						<code>{GUIDE}</code>
					</pre>
				</div>
				<div>
					<h4 className="subtitle">{t("io.claude.voiceTitle")}</h4>
					<p className="text-normal">{t("io.claude.voice")}</p>
				</div>
			</div>
		</div>
	);
};

export default CoClaude;
