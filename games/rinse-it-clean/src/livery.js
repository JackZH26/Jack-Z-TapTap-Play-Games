import * as T from 'three'
import { bitmap } from './assets'
import { glyphs } from './cindy-logo'

// These are measured stations in the supplied 1672 by 941 MEGA design, in pixels.
// Use one atlas on both sides. The shader reverses only the lettering on the far side.
export function wordmark(t, x, y, w, h) {
  t.save()
  t.translate(x, y + h)
  t.transform((w - 0.135 * h) / 62300, 0, (0.135 * h) / 23320, -h / 23320, 0, 0)
  for (const [i, p] of glyphs.entries()) {
    t.fillStyle = i === 5 ? '#fa071e' : '#fff8ef'
    t.fill(new Path2D(p))
  }
  t.restore()
}
const canvas = document.createElement('canvas')
canvas.width = 2816
canvas.height = 1024
export const wrap = new T.CanvasTexture(canvas)
wrap.colorSpace = T.SRGBColorSpace
wrap.anisotropy = 8
function compose(hero) {
  const t = canvas.getContext('2d')
  // Atlas covers x = 224..1504, y = 0..464 of the design.
  t.setTransform(canvas.width / 1280, 0, 0, canvas.height / 464, (-224 * canvas.width) / 1280, 0)
  const paint = (color, path) => {
    t.fillStyle = color
    t.fill(new Path2D(path))
  }
  const body = t.createLinearGradient(0, 75, 0, 405)
  body.addColorStop(0, '#11121c')
  body.addColorStop(0.31, '#1a1a24')
  body.addColorStop(0.68, '#101016')
  body.addColorStop(1, '#090a10')
  t.fillStyle = body
  t.fillRect(224, 0, 1280, 464)
  paint('#fff8f0', 'M224 0H1040L753 162L476 325L460 400L224 391Z')
  paint('#ff1021', 'M433 196L447 204V208L433 216V210L441 206L433 202ZM450 209H462V214H450Z')
  paint('#be0b1f', 'M553 280L664 214L608 250Z')
  paint('#ff1325', 'M554 279L642 224L711 190L664 218Z')
  paint('#ee0b23', 'M651 250L746 198L728 211L834 179L708 224L667 248L696 225Z')
  paint('#ff2932', 'M654 247L744 199L729 212L794 193L741 211L684 232L701 220Z')
  paint('#4868a8', 'M813 195Q912 148 1041 139L974 150L908 167Z')
  paint('#0c4795', 'M822 194L920 158L983 151L906 169L864 177Z')
  paint('#db0c27', 'M719 394L851 356L939 320L851 370L757 390L829 363Z')
  paint('#fe1528', 'M759 387L924 328L868 355L881 353L835 368L749 394L828 364Z')
  paint('#2464be', 'M823 404L965 352L875 388L842 404Z')
  paint('#e40a2c', 'M829 402L903 374L869 388Z')
  paint('#9e0b20', 'M1249 207L1356 125L1423 89L1406 116Z')
  paint('#db0820', 'M1301 102Q1379 85 1424 79L1423 90L1350 94L1388 88Z')
  paint(
    '#fb1432',
    'M1220 207L1347 136L1328 153L1389 111L1350 134L1430 78L1418 113L1379 126L1393 113L1324 162Z',
  )
  paint('#fa5658', 'M1285 164L1428 83L1362 113Z')
  paint('#0d3f98', 'M1303 152L1380 108L1333 142Z')
  paint('#f51c37', 'M1255 260L1350 201L1426 164L1354 202Z')
  paint('#5287d1', 'M1272 251L1363 198L1423 169L1355 203Z')
  paint('#093576', 'M1240 273L1422 209L1362 237L1409 219L1294 301L1376 235L1321 256L1234 284Z')
  paint('#2c72c9', 'M1236 274L1333 237L1393 218L1318 245Z')
  paint('#f31227', 'M1321 344L1423 270L1355 326L1400 299L1332 354Z')
  paint('#c70e1c', 'M1330 338L1403 286L1368 314Z')
  if (hero) {
    t.save()
    t.clip(
      new Path2D(
        'M833 57 L1277 57 L1286 240 L1208 280 L1200 396 L921 396 L931 357 L937 339 L907 356 L844 328 Z',
      ),
    )
    // Keep the complete official portrait as the sole illustration, including the cat.
    // Lighten only the surrounding black field to the adjacent vinyl's black point.
    t.globalCompositeOperation = 'lighten'
    t.transform(0.433, 0, -0.006, 0.364, 852, 48)
    t.drawImage(hero, 0, 0)
    t.restore()
  }
  paint('#e30d2b', 'M789 377L941 318L862 351L879 350Z')
  paint('#f32534', 'M834 399L981 338L866 388Z')
  paint('#1f58be', 'M842 400L930 363L886 386Z')
  paint('#ff0c21', 'M531 398L1189 396L1189 399L531 401Z')
  wordmark(t, 607, 261, 213, 73)
  t.save()
  t.translate(611, 345)
  t.transform(1, 0, -0.22, 1, 0, 0)
  t.font = 'bold 13px Arial'
  t.textBaseline = 'top'
  t.fillStyle = '#fff7f1'
  const slogan = 'CONSIDER IT DONE'
  let total = t.measureText(slogan).width
  const gap = (178 - total) / (slogan.length - 1)
  for (const c of slogan) {
    t.fillText(c, 0, 0)
    t.translate(t.measureText(c).width + gap, 0)
  }
  t.restore()
  wrap.needsUpdate = true
}
compose(null)
bitmap('./cindy.webp').then((image) => {
  if (image) compose(image)
})
