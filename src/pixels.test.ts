import { expect, test } from "vitest"
import { type Horizon, paintHorizon, reachAt, shadeAt, WHITE } from "./pixels"

const SCREENS: Horizon[] = [
  { columns: 288, rows: 180, clear: 50, column: 156 },
  { columns: 78, rows: 169, clear: 26, column: 74 },
  { columns: 169, rows: 120, clear: 16, column: 156 },
]
const MOMENTS = Array.from({ length: 40 }, (_, index) => index * 7.3)

test("nothing is drawn behind words", () => {
  let drawn = 0
  for (const screen of SCREENS) {
    const left = Math.ceil((screen.columns - screen.column) / 2)
    for (const seconds of MOMENTS) {
      for (let x = left; x < left + screen.column; x++) {
        const reach = reachAt(screen, seconds, x)
        for (let y = 0; y < screen.rows - screen.clear; y++) drawn += shadeAt(screen, seconds, x, y, reach)
      }
    }
  }
  expect(drawn).toBe(0)
})

test("the last row is always the white of the page", () => {
  for (const screen of SCREENS) {
    for (const seconds of MOMENTS) {
      for (let x = 0; x < screen.columns; x++) {
        expect(shadeAt(screen, seconds, x, screen.rows - 1, reachAt(screen, seconds, x))).toBe(WHITE)
      }
    }
  }
})

test("pixels arrive at the shade they are changing to", () => {
  const screen: Horizon = { columns: 78, rows: 169, clear: 26, column: 74 }
  const settled = new Uint8ClampedArray(screen.columns * screen.rows * 4)
  const eased = new Uint8ClampedArray(settled.length)
  paintHorizon(settled, screen, 5, 1)
  for (let frame = 0; frame < 60; frame++) paintHorizon(eased, screen, 5, 0.2)
  expect(eased).toEqual(settled)
})
