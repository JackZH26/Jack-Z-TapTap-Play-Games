import { build } from 'esbuild'
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises'
const text = async (path) => (await readFile(path, 'utf8')).replace(/^\uFEFF/, '')
const encode = async (path) => (await readFile(path)).toString('base64')
await mkdir('dist', { recursive: true })
const result = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'iife',
  write: false,
  minify: false,
  loader: { '.webp': 'dataurl', '.mp3': 'dataurl' },
  target: 'es2020',
  legalComments: 'inline',
})
const styles = await text('src/style.css')
const license = await text('THREE-LICENSE.txt')
const page = (await text('src/page.html'))
  .replace('/*styles*/', () => styles)
  .replace('/*bundle*/', () => result.outputFiles[0].text.replaceAll('</script', '<\\/script'))
  .replace('<!-- license -->', () => '<!-- ' + license + ' -->')
await writeFile('dist/index.html', page)
