import { expect, test } from "vitest"
import { type Area, buildScene, type Moment, paintScene, shadesOf, WHITE } from "./pixels"

const area = (left: number, top: number, right: number, bottom: number): Area => ({ left, top, right, bottom })
/** Words where they stand on a laptop, a phone, a tablet and a phone held sideways. */
const SCREENS = [
  { columns: 360, rows: 225, words: [area(20, 2, 57, 13), area(300, 4, 338, 12), area(19, 38, 169, 82), area(20, 89, 184, 113), area(16, 117, 164, 172)] },
  { columns: 130, rows: 281, words: [area(7, 2, 56, 16), area(107, 2, 125, 18), area(6, 26, 110, 56), area(7, 67, 124, 104), area(2, 110, 64, 184)] },
  { columns: 256, rows: 341, words: [area(10, 4, 60, 18), area(10, 66, 210, 126), area(10, 137, 230, 168), area(6, 174, 68, 247)] },
  { columns: 247, rows: 230, words: [area(10, 4, 60, 18), area(10, 40, 200, 90), area(10, 95, 230, 130), area(6, 134, 68, 212)] },
]
/** The light passes over the words too, since it follows the pointer. */
const MOMENTS: Moment[] = Array.from({ length: 10 }, (_, index) => ({
  seconds: index * 7.3,
  lightX: 30 + index * 30,
  lightY: 40 + index * 12,
  arrived: Math.min(1, index / 5),
}))
const drawn = SCREENS.flatMap(({ columns, rows, words }) => {
  const scene = buildScene(columns, rows, words)
  return MOMENTS.map((moment) => ({ columns, rows, words, shades: shadesOf(scene, moment) }))
})

test("nothing is drawn behind words", () => {
  for (const { columns, words, shades } of drawn) {
    for (const { left, top, right, bottom } of words) {
      for (let y = top; y < bottom; y++) {
        const row = shades.subarray(y * columns + left, y * columns + right)
        expect(row.every((shade) => shade === 0)).toBe(true)
      }
    }
  }
})

test("the last row is always the white of the page", () => {
  for (const { columns, rows, shades } of drawn) {
    expect(shades.subarray((rows - 1) * columns).every((shade) => shade === WHITE)).toBe(true)
  }
})

test("the tower stands clear of the words, and holds its place while a question grows", () => {
  for (const { columns, rows, words } of SCREENS) {
    const scene = buildScene(columns, rows, words)
    expect(scene.scale).toBeGreaterThan(0)
    expect(scene.middle).toBeGreaterThan(columns / 2)
    const grown = buildScene(columns, rows, words.map((word) => ({ ...word, bottom: word.bottom + 9 })), scene)
    expect(grown.facade).toBe(scene.facade)
    expect(grown.room).not.toEqual(scene.room)
  }
})

test("a screen with no room for the tower has none", () => {
  expect(buildScene(107, 90, [area(4, 2, 103, 70)]).scale).toBe(0)
})

test("pixels arrive at the shade they are changing to", () => {
  const { columns, rows, words } = SCREENS[1]!
  const scene = buildScene(columns, rows, words)
  const settled = new Uint8ClampedArray(columns * rows * 4)
  const eased = new Uint8ClampedArray(settled.length)
  const moment = MOMENTS[6]!
  paintScene(settled, scene, moment, 1)
  for (let frame = 0; frame < 60; frame++) paintScene(eased, scene, moment, 0.2)
  expect(eased).toEqual(settled)
})
