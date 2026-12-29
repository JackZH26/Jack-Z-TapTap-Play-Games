import { build } from 'esbuild'
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises'
const text = async (path) => (await readFile(path, 'utf8')).replace(/^\uFEFF/, '')
const encode = async (path) => (await readFile(path)).toString('base64')
await mkdir('dist', { recursive: true })
await Promise.all(
  ['index.html', 'assets', 'packs'].map((path) => cp(path, 'dist/' + path, { recursive: true })),
)
await build({
  entryPoints: { game: 'src/main.js', chapter: 'src/chapter.js', vault: 'src/vault.js' },
  bundle: true,
  platform: 'browser',
  format: 'esm',
  splitting: true,
  chunkNames: 'scene-[hash]',
  target: 'es2022',
  define: { BUILD: JSON.stringify('standalone'), STREAMED: 'true' },
  outdir: 'dist',
  legalComments: 'inline',
  charset: 'utf8',
})
