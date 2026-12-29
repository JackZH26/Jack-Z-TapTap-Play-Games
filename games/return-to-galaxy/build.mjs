import { build } from 'esbuild'
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises'
const text = async (path) => (await readFile(path, 'utf8')).replace(/^\uFEFF/, '')
const encode = async (path) => (await readFile(path)).toString('base64')
await mkdir('dist', { recursive: true })
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { gzipSync } from 'node:zlib'
const require = createRequire(import.meta.url)
const program = {}
for (const rel of fs.readdirSync('scripts', { recursive: true }).sort()) {
  if (rel.endsWith('.lua')) {
    const file = path.join('scripts', rel)
    program[file.split(path.sep).join('/')] = await text(file)
  }
}
await writeFile('dist/program.gz', gzipSync(JSON.stringify(program), { level: 9 }))
await cp(require.resolve('wasmoon/dist/glue.wasm'), 'dist/lua.wasm')
for (const name of ['index.html', 'assets', 'assets.json', 'style.css', 'bridge.lua'])
  await cp(name, 'dist/' + name, { recursive: true })
await build({
  entryPoints: ['source/app.js'],
  outfile: 'dist/game.js',
  bundle: true,
  format: 'esm',
  platform: 'browser',
  external: ['fs', 'path', 'crypto', 'module', 'url', 'child_process'],
})
