import test from "node:test"
import assert from "node:assert/strict"
import {
  CHARACTER_POOL,
  getCharacterDistance,
  getCharacterTemplate,
  pickDistinctCharacters,
  recognizeCharacter,
} from "../src/utils/character-recognition.mjs"

function transformStrokes(strokes, scale = 3, offsetX = 120, offsetY = 80) {
  return strokes.map((stroke) =>
    stroke.map(({ x, y }) => ({
      x: offsetX + x * scale,
      y: offsetY + y * scale,
    }))
  )
}

test("recognizes a translated, scaled multi-stroke character", () => {
  const strokes = transformStrokes(getCharacterTemplate("A"))
  const match = recognizeCharacter(strokes, [
    { type: "arcane", character: "A" },
    { type: "fire", character: "B" },
  ])

  assert.equal(match.type, "arcane")
  assert.equal(match.character, "A")
})

test("recognizes every supported target against other active spell targets", () => {
  for (const character of CHARACTER_POOL) {
    const [other, third] = pickDistinctCharacters(2, [character])
    const match = recognizeCharacter(transformStrokes(getCharacterTemplate(character)), [
      { type: "target", character },
      { type: "other", character: other },
      { type: "third", character: third },
    ])

    assert.equal(match && match.character, character)
  }
})

test("tolerates small deviations in a drawn character", () => {
  const strokes = getCharacterTemplate("R").map((stroke, strokeIndex) =>
    stroke.map(({ x, y }, pointIndex) => ({
      x: 120 + x * 220 + Math.sin(pointIndex + strokeIndex) * 7,
      y: 80 + y * 170 + Math.cos(pointIndex + strokeIndex) * 7,
    }))
  )
  const [other] = pickDistinctCharacters(1, ["R"])
  const match = recognizeCharacter(strokes, [
    { type: "arcane", character: "R" },
    { type: "fire", character: other },
  ])

  assert.equal(match && match.character, "R")
})

test("rejects incomplete gestures", () => {
  assert.equal(recognizeCharacter([[{ x: 10, y: 10 }]], [{ type: "arcane", character: "A" }]), null)
})

test("chooses distinct targets from the letters-and-digits pool", () => {
  for (let iteration = 0; iteration < 100; iteration++) {
    const characters = pickDistinctCharacters(3)

    assert.equal(characters.length, 3)
    assert.equal(new Set(characters).size, 3)
    assert.ok(characters.every((character) => CHARACTER_POOL.includes(character)))
    assert.ok(getCharacterDistance(characters[0], characters[1]) >= 0.055)
    assert.ok(getCharacterDistance(characters[0], characters[2]) >= 0.055)
    assert.ok(getCharacterDistance(characters[1], characters[2]) >= 0.055)
  }
})
