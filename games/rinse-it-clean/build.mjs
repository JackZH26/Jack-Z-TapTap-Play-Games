import { build } from 'esbuild'
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises'
const text = async (path) => (await readFile(path, 'utf8')).replace(/^\uFEFF/, '')
const encode = async (path) => (await readFile(path)).toString('base64')
await mkdir('dist', { recursive: true })
await cp('public', 'dist', { recursive: true })
await build({ entryPoints: ['src/main.js'], bundle: true, outfile: 'dist/game.js', legalComments: 'inline' })
