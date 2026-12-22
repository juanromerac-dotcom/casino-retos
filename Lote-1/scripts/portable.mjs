import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
const root = 'public/art/'
const images = Object.fromEntries(
  readdirSync(root).map((f) => [
    f.slice(0, -5),
    'data:image/webp;base64,' + readFileSync(root + f).toString('base64'),
  ]),
)
const output = (
  await build({
    configFile: false,
    plugins: [react()],
    base: './',
    envDir: false,
    build: {
      target: 'es2020',
      assetsInlineLimit: 100000,
      cssCodeSplit: false,
      write: false,
      rollupOptions: { output: { inlineDynamicImports: true } },
    },
  })
).output
let html = readFileSync('index.html', 'utf8')
  .replace(/<link[^>]*\/>/g, '')
  .replace('./art/marca.webp', images.marca)
const css = output
  .find((x) => x.fileName.endsWith('.css'))
  .source.replaceAll('../art/mesa.webp', images.mesa)
  .replaceAll('./art/mesa.webp', images.mesa)
const js = output.find((x) => x.type === 'chunk').code.replace(/<\/script/gi, '<\\/script')
html = html
  .replace('</head>', () => '<style>' + css + '</style></head>')
  .replace(
    /<script.*?<\/script>/,
    () =>
      '<script type="module">globalThis.casinoArt=' + JSON.stringify(images) + ';\n' + js + '</script>',
  )
writeFileSync('../Casino-sin-conexion.html', html)
