import { drawTower, type Facade, LEFT, scatter, TOWER_HEIGHT, TOWER_WIDTH } from "./tower"

/**
 * The first screen's picture: the Cathedral of Learning standing in cloud, drawn in a handful of blues. Each
 * pixel takes one shade or the next in the regular pattern of old screens. The light follows the pointer.
 * It is worked out at one pixel per pixel drawn and enlarged by CSS, so a frame costs very little.
 */

type Shade = readonly [red: number, green: number, blue: number, alpha: number]

/** From nothing, which lets the night sky behind show, to the white of the page. */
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
export const ORDER = Float32Array.from({ length: 64 }, (_, index) => {
  const [x, y] = [index % 8, index >> 3]
  let order = 0
  for (let bit = 0; bit < 3; bit++) {
    const [across, down] = [(x >> bit) & 1, (y >> bit) & 1]
    order = order * 4 + ((across ^ down) * 2 + down)
  }
  return (order + 0.5) / 64
})

/** A part of the picture, in drawn pixels. */
export type Area = { left: number; top: number; right: number; bottom: number }

export type Scene = {
  columns: number
  rows: number
  /** 0 behind words, where nothing may be drawn, rising to 1 away from them. */
  room: Float32Array
  /** The same for cloud, which stays further off and ends in billows, so the space kept for words has no shape. */
  open: Float32Array
  facade: Facade
  /** The middle of the tower, its foot, and how many rows a foot takes. */
  middle: number
  foot: number
  scale: number
}

/** A moment to draw: the time in seconds, where the light is, and how much of the picture has arrived, 0 to 1. */
export type Moment = { seconds: number; lightX: number; lightY: number; arrived: number }

/** How far from words the picture stays clear, and how far it takes to come back, in pixels. */
const CLEAR = 2
const RETURN = 5
const CLOUD_RETURN = 18
const RAGGED = 16
/** The rows at the foot that belong to the page. */
const FLOOR = 10

/**
 * Sets the tower in the space the words leave free. While the screen keeps its size the tower keeps its place,
 * so a question that grows doesn't move it.
 */
export function buildScene(columns: number, rows: number, words: Area[], before?: Scene | null): Scene {
  if (before?.columns === columns && before.rows === rows) return { ...before, ...roomAround(columns, rows, words) }
  const { left, top, right } = freeSpace(columns, words)
  const foot = rows * 1.02
  const fits = Math.min((foot - top) / (TOWER_HEIGHT + 30), ((right - left) * 1.12) / TOWER_WIDTH)
  // Too small to be read as a tower, it would only be clutter.
  const scale = fits * TOWER_HEIGHT < 44 ? 0 : fits
  const middle = (left + right) / 2
  return {
    columns,
    rows,
    ...roomAround(columns, rows, words),
    facade: drawTower(columns, rows, middle, foot, scale),
    middle,
    foot,
    scale,
  }
}

/** The space to the right of the words, and below any that run the whole way across. */
function freeSpace(columns: number, words: Area[]): Area {
  const across = words.filter(({ right }) => right > columns * 0.7)
  const top = Math.max(0, ...across.map(({ bottom }) => bottom)) + 5
  const beside = words.filter(({ right, bottom }) => right <= columns * 0.7 && bottom > top)
  const left = Math.max(columns * 0.36, ...beside.map(({ right }) => right + 4))
  return { left, top, right: columns, bottom: Infinity }
}

function roomAround(columns: number, rows: number, words: Area[]): Pick<Scene, "room" | "open"> {
  const room = new Float32Array(columns * rows).fill(1)
  const open = new Float32Array(columns * rows).fill(1)
  const reach = CLEAR + CLOUD_RETURN + RAGGED
  for (const { left, top, right, bottom } of words) {
    for (let y = Math.max(0, Math.floor(top - reach)); y < Math.min(rows, bottom + reach); y++) {
      const down = Math.max(top - y - 1, 0, y - bottom)
      for (let x = Math.max(0, Math.floor(left - reach)); x < Math.min(columns, right + reach); x++) {
        const across = Math.max(left - x - 1, 0, x - right)
        const away = Math.sqrt(across * across + down * down) - CLEAR
        const at = y * columns + x
        room[at] = Math.min(room[at]!, smoothstep(0, RETURN, away))
        open[at] = Math.min(open[at]!, smoothstep(0, CLOUD_RETURN, away - RAGGED * sample(x * 1.3 + 60, y * 1.3)))
      }
    }
  }
  return { room, open }
}

/** Paints a moment. `ease` is how far each pixel moves to its new shade, 0 to 1. */
export function paintScene(pixels: Uint8ClampedArray, scene: Scene, moment: Moment, ease: number) {
  const { columns, rows } = scene
  const tones = new Float32Array(columns)
  for (let y = 0; y < rows; y++) {
    toneRow(tones, scene, moment, y)
    for (let x = 0; x < columns; x++) {
      const shade = SHADES[shadeOf(tones[x]!, x, y)]!
      const at = (y * columns + x) * 4
      for (let channel = 0; channel < 4; channel++) {
        const from = pixels[at + channel]!
        const to = shade[channel]!
        if (from !== to) pixels[at + channel] = approach(from, to, ease)
      }
    }
  }
}

/** The shade each pixel of a moment settles on, row by row. */
export function shadesOf(scene: Scene, moment: Moment): Uint8Array {
  const { columns, rows } = scene
  const shades = new Uint8Array(columns * rows)
  const tones = new Float32Array(columns)
  for (let y = 0; y < rows; y++) {
    toneRow(tones, scene, moment, y)
    for (let x = 0; x < columns; x++) shades[y * columns + x] = shadeOf(tones[x]!, x, y)
  }
  return shades
}

/** A pixel between two shades takes the lighter one when its turn in the tile has come. */
function shadeOf(tone: number, x: number, y: number): number {
  return Math.max(0, Math.min(WHITE, Math.floor(tone + ORDER[(y & 7) * 8 + (x & 7)]!)))
}

/** How light each pixel of a row is, from 0 for the sky to WHITE. */
function toneRow(tones: Float32Array, scene: Scene, moment: Moment, y: number) {
  const { columns, rows, room, open, facade, middle, foot, scale } = scene
  const { seconds, lightX, lightY, arrived } = moment
  const fromFoot = rows - 1 - y
  const height = fromFoot / rows

  // Everything arrives from the ground up.
  const present = smoothstep(0, 0.35, arrived * 1.35 - height)
  // The two faces of the tower trade light as it passes from one side to the other.
  const side = scale > 0 ? Math.max(-1, Math.min(1, (lightX - middle) / (90 * scale + columns * 0.12))) : 0
  const lightLeft = 0.14 + 0.56 * smoothstep(-1.1, 1, -side)
  const lightRight = 0.14 + 0.56 * smoothstep(-1.1, 1, side)
  const glowReach = 1 / (columns * 0.05 + 22) ** 2
  const drift = seconds * 1.5
  const page = smoothstep(FLOOR, 0, fromFoot)

  for (let x = 0; x < columns; x++) {
    const at = y * columns + x
    const free = room[at]!
    if (free === 0 && page === 0) {
      tones[x] = 0
      continue
    }
    const glow = Math.exp(-((x - lightX) ** 2 + ((y - lightY) * 1.1) ** 2) * glowReach)
    let tone = Math.max(0, glow * 0.68 - 0.06) * open[at]!

    // Far cloud, dim and slow, behind the tower.
    const [farX, farY] = [x * 0.62 + drift * 0.4, y * 1.05 + 90]
    const farTop = 0.27 + 0.3 * (sample(x * 0.3 + drift * 0.3, 40) - 0.5) + beside(x, columns)
    const far = cloud(farX, farY, height, farTop, 0.13) * open[at]!
    if (far > 0) {
      const turned = sample(farX, farY) - sample(farX + side * 8, farY - 10)
      tone = mix(tone, Math.max(0.35, 1.15 + turned * 1.9 + glow * 0.7), far)
    }

    const face = facade.face[at]!
    if (face) {
      const facing = face === LEFT ? lightLeft : lightRight
      let lit = facade.stone[at]! * (facing + glow * 0.34) * WHITE
      const lamp = facade.lamp[at]!
      if (lamp === 1 || (lamp === 2 && glow > 0.45)) lit = Math.max(lit, lamp === 1 ? 4.2 : 1.2 + glow * 3)
      // Air thickens toward the ground.
      const level = (foot - y) / (scale * TOWER_HEIGHT)
      tone = mix(lit, 1.5, 0.55 * smoothstep(0.45, 0, level))
    }

    // Near cloud, bright, passing in front. The light opens it a little.
    const nearTop = 0.12 + 0.2 * (sample(x * 0.4 - drift * 0.6, 170) - 0.4) + beside(x, columns) * 0.5
    const [nearX, nearY] = [x * 0.78 - drift, y * 1.3 + seconds * 0.3]
    const near = cloud(nearX, nearY, height, nearTop - glow * 0.035, 0.1) * open[at]!
    if (near > 0) {
      // Billows are bright where they turn to the light and blue where they turn away.
      const turned = sample(nearX, nearY) - sample(nearX + side * 9, nearY - 11)
      const body = 2.7 + turned * 4.6 + glow * 0.9 + 2.2 * smoothstep(0.1, 0, height)
      tone = mix(tone, Math.max(1.1, body), near)
    }

    tone = tone * present * free
    tones[x] = mix(tone, WHITE, page)
  }
}

/** Cloud climbs at the edges of the screen, which frames what is between them. */
function beside(x: number, columns: number): number {
  const edge = Math.abs((x + 0.5) / columns - 0.5) * 2
  return 0.07 * smoothstep(0.6, 1, edge)
}

/** How thick a bank of cloud is at a height, 0 to 1. Its upper edge breaks up into billows. */
function cloud(x: number, y: number, height: number, top: number, softness: number): number {
  const depth = (top - height) / softness
  if (depth < -0.75) return 0
  return smoothstep(0, 0.45, depth + (sample(x, y) - 0.5) * 1.5)
}

/** Billows: heaped, rounded lumps of several sizes, as a tile that repeats without a seam. */
const TILE = 256
const billows = (() => {
  const tile = new Float32Array(TILE * TILE)
  for (const [cells, share] of [[6, 0.52], [13, 0.29], [28, 0.19]] as const) {
    const size = TILE / cells
    for (let y = 0; y < TILE; y++) {
      for (let x = 0; x < TILE; x++) tile[y * TILE + x]! += lump(x / size, y / size, cells) * share
    }
  }
  return tile.map((value) => smoothstep(0.42, 0.98, value))
})()

/** Highest at the middle of the nearest of many scattered points. */
function lump(x: number, y: number, cells: number): number {
  const [left, top] = [Math.floor(x), Math.floor(y)]
  let nearest = 1
  for (let cellY = top - 1; cellY <= top + 1; cellY++) {
    for (let cellX = left - 1; cellX <= left + 1; cellX++) {
      const [homeX, homeY] = [((cellX + cells) % cells) + cells * 97, (cellY + cells) % cells]
      const across = cellX + scatter(homeX, homeY) - x
      const down = cellY + scatter(homeX + 511, homeY) - y
      nearest = Math.min(nearest, across * across + down * down)
    }
  }
  return 1 - nearest
}

function sample(x: number, y: number): number {
  const [left, top] = [Math.floor(x), Math.floor(y)]
  const [across, down] = [x - left, y - top]
  const [x0, x1] = [left & (TILE - 1), (left + 1) & (TILE - 1)]
  const [y0, y1] = [(top & (TILE - 1)) * TILE, ((top + 1) & (TILE - 1)) * TILE]
  return mix(mix(billows[y0 + x0]!, billows[y0 + x1]!, across), mix(billows[y1 + x0]!, billows[y1 + x1]!, across), down)
}

/** Rounds toward the goal, so a pixel always arrives at its shade. */
function approach(from: number, to: number, share: number): number {
  const change = (to - from) * share
  return from + (change > 0 ? Math.ceil(change) : Math.floor(change))
}

/** From 0 to 1 between two values, or from 1 to 0 when the first is the larger. */
function smoothstep(from: number, to: number, value: number): number {
  const share = Math.max(0, Math.min(1, (value - from) / (to - from)))
  return share * share * (3 - 2 * share)
}

function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share
}
