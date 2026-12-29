import { clamp } from './rules.js'

export function battlefieldSize(width, height) {
  const cell = Math.max(10, Math.min(54, width / 10, height / 8))
  return {
    cell,
    width: 10 * cell,
    height: Math.min(height, 16 * cell),
  }
}

export function cameraRow(units, visibleRows, fighting) {
  const max = Math.max(0, 16 - visibleRows)
  if (!fighting) {
    return max
  }
  const allies = units.filter((u) => 1 === u.team && u.hp > 0)
  if (!allies.length) {
    return max
  }
  const front = Math.min(...allies.map((u) => u.row)),
    back = Math.max(...allies.map((u) => u.row))
  const enemies = units.filter((u) => 2 === u.team && u.hp > 0)
  const nearest = enemies.sort((a, b) => Math.abs(a.row - front) - Math.abs(b.row - front))[0]
  const top = Math.min(
    front - 1.2,
    nearest ? Math.max(front - 4, nearest.row - (nearest.boss ? 1.7 : 0.7)) : front - 2,
  )
  return clamp((top + back + 1.5 - visibleRows) / 2, 0, max)
}
