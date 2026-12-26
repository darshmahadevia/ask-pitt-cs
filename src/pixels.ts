/**
 * The horizon of the first screen, where its blue dissolves into the white of the page. Small, even pixels
 * thin out from one shade to the next in the regular pattern of old screens, along a slow swell. Above it
 * there is only the plain blue that words sit on. It is worked out at one pixel per pixel drawn and
 * enlarged by CSS, so a frame costs very little.
 */

type Shade = readonly [red: number, green: number, blue: number, alpha: number]

/** From nothing, which lets the blue behind show, to the white of the page. */
const SHADES: readonly Shade[] = [
  [22, 78, 190, 0],
  [22, 78, 190, 255],
  [70, 130, 240, 255],
  [140, 182, 255, 255],
  [208, 224, 255, 255],
  [255, 255, 255, 255],
]
export const WHITE = SHADES.length - 1

/** The order in which the pixels of each 8 by 8 tile change shade, spread as evenly as they can be. */
const ORDER = Array.from({ length: 64 }, (_, index) => {
  const [x, y] = [index % 8, index >> 3]
  let order = 0
  for (let bit = 0; bit < 3; bit++) {
    const [across, down] = [(x >> bit) & 1, (y >> bit) & 1]
    order = order * 4 + ((across ^ down) * 2 + down)
  }
  return (order + 0.5) / 64
})

export type Horizon = {
  columns: number
  rows: number
  /** How many rows at the foot are free of words. In the middle, the light stays within them. */
  clear: number
  /** How many columns in the middle hold words. */
  column: number
}

/** Paints a moment, in seconds. `ease` is how far each pixel moves to its new shade, 0 to 1. */
export function paintHorizon(pixels: Uint8ClampedArray, horizon: Horizon, seconds: number, ease: number) {
  const { columns, rows } = horizon
  for (let x = 0; x < columns; x++) {
    const reach = reachAt(horizon, seconds, x)
    for (let y = 0; y < rows; y++) {
      const shade = SHADES[shadeAt(horizon, seconds, x, y, reach)]
      if (!shade) continue
      const at = (y * columns + x) * 4
      for (let channel = 0; channel < 4; channel++) {
        pixels[at + channel] = approach(pixels[at + channel] ?? 0, shade[channel] ?? 0, ease)
      }
    }
  }
}

/** How many rows up from the foot the light reaches in a column. */
export function reachAt({ columns, rows, clear, column }: Horizon, seconds: number, x: number): number {
  const swell = noise(x * 0.011, seconds * 0.09) * 0.7 + noise(x * 0.03 + 50, seconds * 0.13) * 0.3
  // Beside the words there is room for it to rise higher.
  const beside = smoothstep(0, 75, Math.abs(x + 0.5 - columns / 2) - column / 2)
  return clear * (0.6 + swell * 0.4) + beside * (rows - clear) * 0.35 * swell
}

/** Which shade a pixel takes. */
export function shadeAt(horizon: Horizon, seconds: number, x: number, y: number, reach: number): number {
  const light = 1 - (horizon.rows - 1 - y) / reach
  if (light <= 0) return 0
  const cloud = noise(x * 0.04, y * 0.07 + seconds * 0.12) - 0.5
  const tone = (light ** 1.35 + cloud * light * (1 - light) * 0.9) * WHITE
  return Math.max(0, Math.min(WHITE, Math.floor(tone + (ORDER[(y % 8) * 8 + (x % 8)] ?? 0))))
}

/** Rounds toward the goal, so a pixel always arrives at its shade. */
function approach(from: number, to: number, share: number): number {
  const change = (to - from) * share
  return from + (change > 0 ? Math.ceil(change) : Math.floor(change))
}

function smoothstep(from: number, to: number, value: number): number {
  const share = Math.max(0, Math.min(1, (value - from) / (to - from)))
  return share * share * (3 - 2 * share)
}

/** Smooth noise from 0 to 1. */
function noise(x: number, y: number): number {
  const [left, top] = [Math.floor(x), Math.floor(y)]
  const [across, down] = [smoothstep(0, 1, x - left), smoothstep(0, 1, y - top)]
  return mix(
    mix(hash(left, top), hash(left + 1, top), across),
    mix(hash(left, top + 1), hash(left + 1, top + 1), across),
    down,
  )
}

function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share
}

/** The same number from 0 to 1 every time for the same whole numbers. */
function hash(x: number, y: number): number {
  let mixed = Math.imul(x, 374761393) ^ Math.imul(y, 668265263)
  mixed = Math.imul(mixed ^ (mixed >>> 13), 1274126177)
  mixed = Math.imul(mixed ^ (mixed >>> 16), 1911520717)
  return ((mixed ^ (mixed >>> 15)) >>> 0) / 4294967296
}
