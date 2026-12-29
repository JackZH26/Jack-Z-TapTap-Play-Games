export function spotlight() {
  const source = new Image(),
    node = document.getElementById('finishArt'),
    ctx = node.getContext('2d')
  let chosen
  const draw = () => {
    if (!chosen || !source.naturalWidth) {
      return
    }
    const index = chosen - 1
    node.width = 384
    node.height = 448
    ctx.drawImage(source, (index % 4) * 384, 448 * Math.floor(index / 4), 384, 448, 0, 0, 384, 448)
  }
  source.onload = draw
  return (id) => {
    chosen = id
    source.src || (source.src = './src/dolls.webp')
    draw()
  }
}
