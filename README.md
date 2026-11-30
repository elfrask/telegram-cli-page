# telegram-cli.github.io

Sitio oficial de **telegram-cli (`tgc`)**: landing y documentación en español, construido con
[Vite](https://vite.dev/) (MPA vanilla, CSS y JS propios, sin fuentes ni CDNs externos).

## Desarrollo

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # genera dist/
pnpm preview    # sirve dist/
```

También funciona con `npm install` / `npm run dev` / `npm run build`.

## Estructura

```
index.html                  landing
docs/index.html             índice de documentación
docs/instalacion.html       instalación del CLI (+ prompt «Pídeselo a tu agente»)
docs/plugins.html           plugins del túnel DSH/opencode/pi (+ prompt)
docs/cli.html               comandos, --json, exit codes y pruebas
deploy-notes/index.html     runbook de despliegue + notas de la release v1.0.0
src/style.css               sistema de diseño (dark terminal, acento Telegram)
src/main.js                 nav móvil, copiar al portapapeles, pestañas, scrollspy, terminal
public/favicon.svg          favicon (copia también en favicon.svg para el modo legacy)
```

Todas las páginas son HTML estático con **rutas relativas por profundidad** (`docs/...` desde la
landing, `...` desde `docs/`), porque el sitio se publica como *project page* en
<https://elfrask.github.io/telegram-cli.github.io/>. La base de Vite es `./` para que funcione igual
en el subpath, en la raíz de un dominio propio o en local.

## Despliegue

GitHub Pages se construye desde `dist/` con el workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

1. En **Settings → Pages → Source**, elige **GitHub Actions** (el workflow también lo fuerza con
   `gh api PATCH .../pages -f build_type=workflow`, y `configure-pages` usa `enablement: true`).
2. Cada push a `master` compila y publica el sitio en
   <https://elfrask.github.io/telegram-cli.github.io/>.

`pnpm-workspace.yaml` fija `nodeLinker: hoisted` para evitar problemas de resolución de módulos ESM
con los enlaces de pnpm en Windows; el build es idéntico en Linux (CI).
