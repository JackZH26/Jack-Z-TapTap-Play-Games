const tiers = [
  {
    scale: 1,
    edge: 960,
    pixels: 520000,
  },
  {
    scale: 1.6,
    edge: 1440,
    pixels: 1150000,
  },
  {
    scale: 2.4,
    edge: 2160,
    pixels: 2300000,
  },
]

export function renderScale(width, height, dpr, quality) {
  const { scale, edge, pixels } = tiers[quality]
  return Math.min(
    dpr || 1,
    scale,
    edge / Math.max(width, height, 1),
    Math.sqrt(pixels / Math.max(width * height, 1)),
  )
}
