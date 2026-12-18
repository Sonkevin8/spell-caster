export const CHARACTER_POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

const GLYPH_STROKES = {
  A: "0,1 0.5,0 1,1|0.2,0.65 0.8,0.65",
  B: "0,0 0,1|0,0 0.65,0 1,0.2 0.65,0.5 0,0.5|0,0.5 0.65,0.5 1,0.7 0.65,1 0,1",
  C: "1,0.15 0.75,0 0.25,0 0,0.25 0,0.75 0.25,1 0.75,1 1,0.85",
  D: "0,0 0,1|0,0 0.65,0 1,0.25 1,0.75 0.65,1 0,1",
  E: "1,0 0,0 0,1 1,1|0,0.5 0.75,0.5",
  F: "0,1 0,0 1,0|0,0.5 0.75,0.5",
  G: "1,0.15 0.75,0 0.25,0 0,0.25 0,0.75 0.25,1 1,1 1,0.55 0.55,0.55",
  H: "0,0 0,1|1,0 1,1|0,0.5 1,0.5",
  I: "0,0 1,0|0.5,0 0.5,1|0,1 1,1",
  J: "1,0 1,0.75 0.75,1 0.25,1 0,0.75",
  K: "0,0 0,1|1,0 0,0.5 1,1",
  L: "0,0 0,1 1,1",
  M: "0,1 0,0 0.5,0.5 1,0 1,1",
  N: "0,1 0,0 1,1 1,0",
  O: "0.5,0 0.2,0 0,0.25 0,0.75 0.2,1 0.8,1 1,0.75 1,0.25 0.8,0 0.5,0",
  P: "0,1 0,0 0.7,0 1,0.2 1,0.4 0.7,0.55 0,0.55",
  Q: "0.5,0 0.2,0 0,0.25 0,0.75 0.2,1 0.8,1 1,0.75 1,0.25 0.8,0 0.5,0|0.6,0.65 1,1",
  R: "0,1 0,0 0.7,0 1,0.2 1,0.4 0.7,0.55 0,0.55|0.55,0.55 1,1",
  S: "1,0 0.25,0 0,0.2 0.15,0.45 0.85,0.55 1,0.8 0.75,1 0,1",
  T: "0,0 1,0|0.5,0 0.5,1",
  U: "0,0 0,0.75 0.25,1 0.75,1 1,0.75 1,0",
  V: "0,0 0.5,1 1,0",
  W: "0,0 0.2,1 0.5,0.5 0.8,1 1,0",
  X: "0,0 1,1|1,0 0,1",
  Y: "0,0 0.5,0.5 1,0|0.5,0.5 0.5,1",
  Z: "0,0 1,0 0,1 1,1",
  0: "0.5,0 0.2,0 0,0.25 0,0.75 0.2,1 0.8,1 1,0.75 1,0.25 0.8,0 0.5,0",
  1: "0.2,0.2 0.5,0 0.5,1|0.2,1 0.8,1",
  2: "0,0.2 0.2,0 0.8,0 1,0.2 0,0.8 0,1 1,1",
  3: "0,0 1,0 0.55,0.5 1,0.5 1,0.8 0.8,1 0,1",
  4: "0,0 0,0.55 1,0.55|0.75,0 0.75,1",
  5: "1,0 0,0 0,0.5 0.75,0.5 1,0.7 1,0.8 0.75,1 0,1",
  6: "1,0 0.25,0 0,0.25 0,0.75 0.25,1 0.75,1 1,0.75 0.75,0.5 0,0.5",
  7: "0,0 1,0 0.3,1",
  8: "0.5,0 0.2,0 0,0.2 0.2,0.5 0.8,0.5 1,0.2 0.8,0 0.5,0|0.2,0.5 0,0.8 0.2,1 0.8,1 1,0.8 0.8,0.5",
  9: "1,0.5 0.25,0.5 0,0.25 0.25,0 0.75,0 1,0.25 1,0.75 0.75,1 0,1",
}

function parseStrokes(path) {
  return path.split("|").map((stroke) =>
    stroke
      .trim()
      .split(/\s+/)
      .map((point) => {
        const [x, y] = point.split(",").map(Number)
        return { x, y }
      })
  )
}

function normalizeStrokes(strokes) {
  const points = strokes.flat().filter(({ x, y }) => Number.isFinite(x) && Number.isFinite(y))
  if (points.length < 2) return null

  const minX = Math.min(...points.map(({ x }) => x))
  const maxX = Math.max(...points.map(({ x }) => x))
  const minY = Math.min(...points.map(({ y }) => y))
  const maxY = Math.max(...points.map(({ y }) => y))
  const width = maxX - minX
  const height = maxY - minY
  if (width < 1e-4 || height < 1e-4) return null

  return strokes.map((stroke) =>
    stroke.map(({ x, y }) => ({
      x: (x - minX) / width,
      y: (y - minY) / height,
    }))
  )
}

function resampleStrokes(strokes, count = 64) {
  const segments = []
  let totalLength = 0

  for (const stroke of strokes) {
    for (let index = 1; index < stroke.length; index++) {
      const start = stroke[index - 1]
      const end = stroke[index]
      const length = Math.hypot(end.x - start.x, end.y - start.y)
      if (length === 0) continue
      segments.push({ start, end, length, startLength: totalLength })
      totalLength += length
    }
  }

  if (!segments.length) return []

  const points = []
  let segmentIndex = 0
  for (let index = 0; index < count; index++) {
    const targetLength = (index / (count - 1)) * totalLength
    while (
      segmentIndex < segments.length - 1 &&
      segments[segmentIndex].startLength + segments[segmentIndex].length < targetLength
    ) {
      segmentIndex++
    }

    const segment = segments[segmentIndex]
    const progress = Math.min(1, (targetLength - segment.startLength) / segment.length)
    points.push({
      x: segment.start.x + (segment.end.x - segment.start.x) * progress,
      y: segment.start.y + (segment.end.y - segment.start.y) * progress,
    })
  }

  return points
}

const TEMPLATES = Object.fromEntries(
  Object.entries(GLYPH_STROKES).map(([character, path]) => {
    const strokes = normalizeStrokes(parseStrokes(path))
    return [character, resampleStrokes(strokes)]
  })
)

function directedDistance(pointsA, pointsB) {
  return (
    pointsA.reduce((sum, pointA) => {
      const nearest = pointsB.reduce(
        (minimum, pointB) => Math.min(minimum, Math.hypot(pointA.x - pointB.x, pointA.y - pointB.y)),
        Infinity
      )
      return sum + nearest
    }, 0) / pointsA.length
  )
}

export function getCharacterDistance(characterA, characterB) {
  const pointsA = TEMPLATES[characterA]
  const pointsB = TEMPLATES[characterB]
  if (!pointsA || !pointsB) return Infinity
  return (directedDistance(pointsA, pointsB) + directedDistance(pointsB, pointsA)) / 2
}

export function recognizeCharacter(strokes, targets) {
  const normalized = normalizeStrokes(strokes)
  if (!normalized) return null

  const points = resampleStrokes(normalized)
  if (!points.length) return null

  const results = targets
    .filter(({ character }) => TEMPLATES[character])
    .map((target) => ({
      ...target,
      distance:
        (directedDistance(points, TEMPLATES[target.character]) +
          directedDistance(TEMPLATES[target.character], points)) /
        2,
    }))
    .sort((a, b) => a.distance - b.distance)

  const winner = results[0]
  const runnerUp = results[1]
  if (!winner || winner.distance > 0.22 || (runnerUp && runnerUp.distance - winner.distance < 0.025)) return null

  return { ...winner, score: 1 - winner.distance }
}

export function pickDistinctCharacters(count, excluded = [], random = Math.random) {
  const available = CHARACTER_POOL.split("").filter((character) => !excluded.includes(character))
  for (let index = available.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(random() * (index + 1))
    const character = available[index]
    available[index] = available[swapIndex]
    available[swapIndex] = character
  }

  const selected = []

  for (const character of available) {
    if (
      excluded.every((other) => getCharacterDistance(character, other) >= 0.055) &&
      selected.every((other) => getCharacterDistance(character, other) >= 0.055)
    ) {
      selected.push(character)
    }
    if (selected.length === count) return selected
  }

  return selected
}

export function getCharacterTemplate(character) {
  return GLYPH_STROKES[character] ? parseStrokes(GLYPH_STROKES[character]) : null
}

export { normalizeStrokes }
