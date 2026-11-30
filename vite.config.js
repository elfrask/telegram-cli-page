import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

const page = (name) => fileURLToPath(new URL(name, import.meta.url))

// Sitio multi-página (MPA) vanilla. Se publica como project page en
// https://elfrask.github.io/telegram-cli.github.io/ (subpath), así que la base
// es relativa: funciona igual en el subpath, en la raíz o en un dominio propio.
export default defineConfig({
  base: './',
  appType: 'mpa',
  build: {
    target: 'es2020',
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        landing: page('./index.html'),
        docs: page('./docs/index.html'),
        instalacion: page('./docs/instalacion.html'),
        plugins: page('./docs/plugins.html'),
        cli: page('./docs/cli.html'),
        deploy_notes: page('./deploy-notes/index.html'),
      },
    },
  },
  server: {
    port: 5173,
    strictPort: true,
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
})
