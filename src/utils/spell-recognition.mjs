const SAMPLE_COUNT = 64
const MAX_MATCH_DISTANCE = 0.18
const MIN_MATCH_GAP = 0.025

function getDistance(start, end) {
  return Math.hypot(end.x - start.x, end.y - start.y)
}

export function parseSvgPolyline(pathData) {
  const points = []
  const commandPattern = /[ML]\s*(-?(?:\d+\.?\d*|\.\d+))[\s,]+(-?(?:\d+\.?\d*|\.\d+))/gi
  let match

  while ((match = commandPattern.exec(pathData))) {
    points.push({ x: Number(match[1]), y: Number(match[2]) })
  }

  return points
}

function resamplePath(points) {
  if (!Array.isArray(points) || points.length < 2) return null

  const segments = []
  let totalLength = 0

  for (let index = 1; index < points.length; index++) {
    const start = points[index - 1]
    const end = points[index]
    const length = getDistance(start, end)
    if (!Number.isFinite(length) || length === 0) continue
    segments.push({ start, end, length, startLength: totalLength })
    totalLength += length
  }

  if (totalLength === 0) return null

  const samples = []
  let segmentIndex = 0
  for (let index = 0; index < SAMPLE_COUNT; index++) {
    const targetLength = (index / (SAMPLE_COUNT - 1)) * totalLength

    while (
      segmentIndex < segments.length - 1 &&
      segments[segmentIndex].startLength + segments[segmentIndex].length < targetLength
    ) {
      segmentIndex++
    }

    const segment = segments[segmentIndex]
    const progress = Math.min(1, (targetLength - segment.startLength) / segment.length)
    samples.push({
      x: segment.start.x + (segment.end.x - segment.start.x) * progress,
      y: segment.start.y + (segment.end.y - segment.start.y) * progress,
    })
  }

  const minX = Math.min(...samples.map(({ x }) => x))
  const maxX = Math.max(...samples.map(({ x }) => x))
  const minY = Math.min(...samples.map(({ y }) => y))
  const maxY = Math.max(...samples.map(({ y }) => y))
  const width = maxX - minX
  const height = maxY - minY
  if (width < 1e-4 || height < 1e-4) return null

  return samples.map(({ x, y }) => ({
    x: (x - minX) / width,
    y: (y - minY) / height,
  }))
}

function pathDistance(first, second) {
  const rows = first.length
  const columns = second.length
  const costs = Array.from({ length: rows + 1 }, () => new Array(columns + 1).fill(Infinity))
  const lengths = Array.from({ length: rows + 1 }, () => new Array(columns + 1).fill(0))
  costs[0][0] = 0

  for (let row = 1; row <= rows; row++) {
    for (let column = 1; column <= columns; column++) {
      const previous = [
        [costs[row - 1][column - 1], lengths[row - 1][column - 1]],
        [costs[row - 1][column], lengths[row - 1][column]],
        [costs[row][column - 1], lengths[row][column - 1]],
      ].reduce((best, candidate) => (candidate[0] < best[0] ? candidate : best))

      costs[row][column] = previous[0] + getDistance(first[row - 1], second[column - 1])
      lengths[row][column] = previous[1] + 1
    }
  }

  return costs[rows][columns] / lengths[rows][columns]
}

export function recognizeSpell(points, spells) {
  const normalizedInput = resamplePath(points)
  if (!normalizedInput) return null

  const results = spells
    .map((spell) => {
      const template = resamplePath(spell.path)
      if (!template) return null

      const reversed = [...template].reverse()
      const distance = Math.min(
        pathDistance(normalizedInput, template),
        pathDistance(normalizedInput, reversed)
      )
      return { ...spell, distance }
    })
    .filter(Boolean)
    .sort((first, second) => first.distance - second.distance)

  const winner = results[0]
  const runnerUp = results[1]
  if (
    !winner ||
    winner.distance > MAX_MATCH_DISTANCE ||
    (runnerUp && runnerUp.distance - winner.distance < MIN_MATCH_GAP)
  ) {
    return null
  }

  return { ...winner, score: 1 - winner.distance }
}
