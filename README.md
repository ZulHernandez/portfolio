# Portafolio de Saúl Hernández

Sitio en inglés y español publicado en [zulhernandez.com](https://zulhernandez.com). React, TypeScript, Vite y Sass.

## Desarrollo

Requiere Node 22.

```bash
npm ci
cp .env.example .env   # opcional: lista de canciones de "sobre mí"
npm run dev
```

| Comando | Para qué sirve |
| --- | --- |
| `npm run lint` | Revisar el código |
| `npm test -- --run` | Correr las pruebas |
| `npm run build:css` | Regenerar `style.css` después de editar los `.scss` |
| `npm run build` | Generar el sitio en `dist/` |

## Contenido

- Trabajos y experiencia: `public/data/works.json` y `public/data/experience.json`.
- Textos: `src/locales/en/translation.json` y `src/locales/es/translation.json`, con las mismas claves.
- Rutas nuevas: agrégalas en `src/App.tsx`, `scripts/generate-seo-html.mjs` y `src/components/general/CoSeo.tsx`.

## Publicación

Cada push a `main` publica en Hostinger con GitHub Actions. Si solo cambia `public/data/`, se sube únicamente esa carpeta.

Secrets del repositorio: `HOSTINGER_FTP_SERVER`, `HOSTINGER_FTP_USERNAME`, `HOSTINGER_FTP_PASSWORD`, `VITE_YOUTUBE_API_KEY` y `VITE_YOUTUBE_PLAYLIST_ID`.

La clave de YouTube termina en el JavaScript público del sitio, así que debe estar limitada en Google Cloud al dominio `zulhernandez.com` y a YouTube Data API v3.
