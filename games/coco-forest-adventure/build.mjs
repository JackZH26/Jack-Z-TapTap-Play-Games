import { build } from 'esbuild'
import fs from 'node:fs'
const read = (p) => fs.readFileSync(p, 'utf8')
const {
  outputFiles: [bundle],
} = await build({
  entryPoints: ['lantern/game/main.js'],
  bundle: true,
  minify: false,
  write: false,
  loader: { '.glsl': 'text' },
  target: 'es2020',
})
const audio = 'music/'
const tracks = fs
  .readdirSync(audio)
  .filter((n) => n.endsWith('.m4a'))
  .sort()
  .map((n) => 'data:audio/mp4;base64,' + fs.readFileSync(audio + n).toString('base64'))
if (tracks.length !== 12) throw Error('Twelve masters required')
const skin = read('lantern/game/forest.css')
  .replace(
    '@icons@',
    'data:image/webp;base64,' + fs.readFileSync('lantern/game/ui/icons.webp').toString('base64'),
  )
  .replace(
    '@toy@',
    'data:font/woff2;base64,' + fs.readFileSync('lantern/game/ui/toy.woff2').toString('base64'),
  )
  .replace(
    /@(wide|tall)@/g,
    (_, id) =>
      'data:image/webp;base64,' + fs.readFileSync('lantern/game/ui/' + id + '.webp').toString('base64'),
  )
let page = read('lantern/game/template.html')
  .replace('/*skin*/', () => skin)
  .replace('/*bundle*/', () =>
    ('const masters=' + JSON.stringify(tracks) + ';\n' + bundle.text).replaceAll('</script', '<\\/script'),
  )
page +=
  '\n<!--\n' +
  ['lantern/game/ui/OFL.txt', 'vendor/THREE-LICENSE', 'vendor/woolgathering/LICENSE'].map(read).join('\n') +
  '\n-->'
fs.mkdirSync('dist', { recursive: true })
fs.writeFileSync('dist/index.html', page)
