import { build } from 'esbuild'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

export async function pack(entry, html, css, output) {
  const result = await build({
    entryPoints: [entry],
    format: 'iife',
    bundle: true,
    minify: false,
    write: false,
    loader: { '.k3': 'binary', '.webp': 'dataurl', '.mp3': 'dataurl', '.woff2': 'dataurl' },
    target: ['safari16', 'chrome110', 'firefox115'],
    charset: 'utf8',
    legalComments: 'inline',
  })
  const code = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
  const id = createHash('sha256').update(html).update(css).update(code).digest('hex').slice(0, 16)
  const page = html
    .replace('/* STYLES */', () => css)
    .replace('/* SCRIPT */', () => code)
    .replaceAll('%BUILD%', id)
  await writeFile(output, page)
  console.log(output, Buffer.byteLength(page), 'bytes ·', id)
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await mkdir('dist', { recursive: true })
  const notices = await Promise.all(
    ['three-LICENSE.txt', 'fflate-LICENSE.txt', 'OFL.txt'].map((f) => readFile('assets/' + f, 'utf8')),
  )
  const cover = await readFile('cover.webp')
  const html = (await readFile('src/index.html', 'utf8'))
    .replace('%COVER%', 'data:image/webp;base64,' + cover.toString('base64'))
    .replace(
      '</body>',
      '<script type="text/plain" id="thirdParty">' + notices.join('\n\n') + '</script>\n</body>',
    )
  const title = await readFile('assets/title.woff2')
  const css = (await readFile('src/game.css', 'utf8')).replace(
    '%TITLE_FONT%',
    'data:font/woff2;base64,' + title.toString('base64'),
  )
  await pack('src/main.js', html, css, 'dist/index.html')
}
