import i18n from "../i18n";

const REPO_URL = "https://github.com/ZulHernandez/portfolio";

// public/sign.svg en caracteres. Solo usa ASCII básico para que las columnas
// queden alineadas en la consola de cualquier navegador.
const SIGNATURE = `
                                     ##+
                     +          ##  ####     .#.
                    ##         .## .###.    ##+
                   ##          ##+ ####    ##.
                  ##+          ## .###   .##
                 +##          ##+ ###.  +#+  ..    .++####+
                .##          .##  ###  ##.+#########++..++####.
                ##           ### +## .######################+
               ##           ###  ########. #############+.
              .#+ ++##+############+##+        .  ####
              ##  ##.++.+#####++##              .+###.
             ##      +####+ ## ##+        .+#####+.
            +#.  .+###+    +#+###    .+#####+.
           .##+###+.       ###########+.
         + ####+         .######++.
        +###.     ..+#######. ..
     +###...++######+.   +#.
  .##########+.
 +###++.
`;

const SIGNATURE_STYLE = "color: #ff2079; font: bold 10px/12px Consolas, Menlo, monospace;";
const TEXT_STYLE = "color: #ff2079; font: bold 13px/20px sans-serif;";

/** Saluda con la firma del sitio a quien abra la consola del navegador. */
export const printConsoleSignature = () => {
	console.log(
		`%c${SIGNATURE}\n%c${i18n.t("console.greeting")}\n${REPO_URL}`,
		SIGNATURE_STYLE,
		TEXT_STYLE
	);
};
