# Portafolio de Saúl Hernández

Portafolio de diseño UI/UX en inglés y español: **[zulhernandez.com](https://zulhernandez.com)**

![Página de trabajos, con las portadas en 3D](docs/works.webp)

Las portadas de los trabajos son modelos 3D que puedes girar, con la estética de los juegos de PS1. Y si te gusta curiosear, abre la consola del navegador en el sitio.

## Tecnologías

React 18, TypeScript, Vite, Sass, three.js e i18next. Las pruebas corren con Vitest y el código se revisa con ESLint.

## Desarrollo

Requiere Node 22.

```bash
npm ci
cp .env.example .env   # opcional: lista de canciones de "sobre mí"
npm run dev
```

El sitio abre en `http://localhost:5173`. Sin las variables `VITE_YOUTUBE_API_KEY` y `VITE_YOUTUBE_PLAYLIST_ID` todo funciona, menos la lista de canciones.

| Comando | Para qué sirve |
| --- | --- |
| `npm run dev` | Abrir el sitio en local |
| `npm run lint` | Revisar el código |
| `npm test -- --run` | Correr las pruebas |
| `npm run build:css` | Regenerar `style.css` después de editar los `.scss` |
| `npm run model -- src/assets/3d/NOMBRE.3mf` | Convertir un modelo de 3D Builder a `.glb` |
| `npm run build` | Generar el sitio en `dist/` |
| `npm run preview` | Ver en local lo que generó `npm run build` |

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `src/routes/` | Una página por archivo; los casos de estudio están en `works/` |
| `src/components/` | Componentes por página, y los compartidos en `general/` |
| `src/styles/partials/` | Estilos en Sass; `style.css` se genera, no se edita |
| `src/locales/` | Textos en inglés y español |
| `src/assets/3d/` | Modelos 3D |
| `public/data/` | Trabajos y experiencia |
| `scripts/` | Generación de modelos 3D y del HTML de cada ruta |

## Contenido

- Trabajos y experiencia: `public/data/works.json` y `public/data/experience.json`.
- Textos: `src/locales/en/translation.json` y `src/locales/es/translation.json`, con las mismas claves.
- Rutas nuevas: agrégalas en `src/App.tsx`, `scripts/generate-seo-html.mjs` y `src/components/general/CoSeo.tsx`.

## Modelos 3D

Cada modelo tiene su `.3mf` editable y el `.glb` que usa el sitio, en `src/assets/3d/`.

1. Edita el `.3mf` en 3D Builder. El límite es de 600 triángulos por modelo; el convertidor avisa si se pasa.
2. Corre `npm run model -- src/assets/3d/NOMBRE.3mf`.
3. Si es un modelo nuevo, agrégalo en `src/components/context/worksAssets.ts` (las opciones están explicadas en `WorkModel`, en `src/types.ts`).

Salvo GLUE, los modelos se generan con `scripts/models/NOMBRE.mjs`. Volver a correr ese script sobrescribe lo que se haya editado a mano en el `.3mf`.

El aspecto de PS1 sale de `src/utils/ps1Scene.ts`: dibuja a 240 líneas y 30 cuadros por segundo, ajusta los vértices a una rejilla para que tiemblen, reduce los colores con tramado y agrega un grano fino. three.js solo se descarga cuando hay un visor a la vista, y el giro automático se apaga si el sistema pide menos movimiento.

## Publicación

Cada push a `main` publica en Hostinger con GitHub Actions. Si solo cambia `public/data/`, se sube únicamente esa carpeta. En cada push y pull request corren además la revisión del código, las pruebas y el build.

Secrets del repositorio: `HOSTINGER_FTP_SERVER`, `HOSTINGER_FTP_USERNAME`, `HOSTINGER_FTP_PASSWORD`, `VITE_YOUTUBE_API_KEY` y `VITE_YOUTUBE_PLAYLIST_ID`.

La clave de YouTube termina en el JavaScript público del sitio, así que debe estar limitada en Google Cloud al dominio `zulhernandez.com` y a YouTube Data API v3.
