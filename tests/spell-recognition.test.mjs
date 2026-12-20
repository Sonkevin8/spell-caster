import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { recognizeSpell, parseSvgPolyline } from "../src/utils/spell-recognition.mjs"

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

const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8")
const realSpells = [...html.matchAll(/<path\s+id="spell-shape-([^"]+)"[\s\S]*?class="spell"[\s\S]*?d="([^"]+)"/g)]
  .map(([, type, pathData]) => ({ type, path: parseSvgPolyline(pathData) }))

test("recognizes translated, resized, reversed drawings", () => {
  for (const spell of spells) {
    const drawing = spell.path
      .slice()
      .reverse()
      .map(({ x, y }) => ({ x: 120 + x * 360, y: 80 + y * 240 }))

    assert.equal(recognizeSpell(drawing, spells)?.type, spell.type)
  }
})

test("recognizes the spell paths used by the game", () => {
  assert.equal(realSpells.length, 3)

  for (const spell of realSpells) {
    const drawing = spell.path
      .slice()
      .reverse()
      .map(({ x, y }) => ({ x: 50 + x * 2, y: 70 + y * 2 }))

    assert.equal(recognizeSpell(drawing, realSpells)?.type, spell.type)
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
