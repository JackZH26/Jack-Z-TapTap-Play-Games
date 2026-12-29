import { build } from 'esbuild'
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises'
const text = async (path) => (await readFile(path, 'utf8')).replace(/^\uFEFF/, '')
const encode = async (path) => (await readFile(path)).toString('base64')
await mkdir('dist', { recursive: true })
const {
  outputFiles: [js],
} = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  target: 'es2020',
  legalComments: 'inline',
  loader: { '.mp3': 'dataurl', '.webp': 'dataurl' },
  write: false,
})
const read = text
const html =
  '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>吕布战三英</title><style>*{box-sizing:border-box}body{margin:0;background:#1d2226}canvas{display:block;width:100%;height:100%}' +
  ((await read('src/ink.css')) + (await read('src/court.css'))).replace(
    'BRUSH',
    (await readFile('assets/brush.woff2')).toString('base64'),
  ) +
  '</style></head><body><canvas id="arena"></canvas>' +
  (await read('src/layout.html')) +
  '<!-- ' +
  (await read('THREE-LICENSE.txt')) +
  (await read('assets/OFL.txt')) +
  ' --><script>' +
  js.text.replaceAll('</script', '<\\/script') +
  '</script></body></html>'
await writeFile('dist/index.html', html)
