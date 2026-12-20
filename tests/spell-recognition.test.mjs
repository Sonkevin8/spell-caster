import test from "node:test"
import assert from "node:assert/strict"
import { recognizeSpell } from "../src/utils/spell-recognition.mjs"

const spells = [
  {
    type: "arcane",
    path: [
      { x: 0, y: 0 },
      { x: 0, y: 1 },
      { x: 0.25, y: 1.2 },
      { x: 0.75, y: 1.2 },
      { x: 1, y: 1 },
      { x: 1, y: 0 },
      { x: 0.5, y: 0 },
      { x: 0.5, y: 0.55 },
    ],
  },
  {
    type: "fire",
    path: [
      { x: 0, y: 1 },
      { x: 0.25, y: 0 },
      { x: 0.5, y: 1 },
      { x: 0.75, y: 0 },
      { x: 1, y: 1 },
    ],
  },
  {
    type: "vortex",
    path: [
      { x: 0.5, y: 1 },
      { x: 0.5, y: 0 },
      { x: 0, y: 0.6 },
      { x: 1, y: 0.6 },
      { x: 1, y: 1 },
    ],
  },
]

test("recognizes translated, resized, reversed drawings", () => {
  for (const spell of spells) {
    const drawing = spell.path
      .slice()
      .reverse()
      .map(({ x, y }) => ({ x: 120 + x * 360, y: 80 + y * 240 }))

    assert.equal(recognizeSpell(drawing, spells)?.type, spell.type)
  }
})

test("rejects paths that do not match a spell", () => {
  const drawing = [
    { x: 0, y: 0 },
    { x: 0.5, y: 1 },
    { x: 1, y: 0 },
    { x: 0.5, y: 0.5 },
  ]

  assert.equal(recognizeSpell(drawing, spells), null)
})

test("rejects degenerate paths", () => {
  assert.equal(recognizeSpell([{ x: 10, y: 10 }, { x: 10, y: 10 }], spells), null)
})
