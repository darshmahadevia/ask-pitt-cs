/**
 * The Cathedral of Learning, the tower at the middle of Pitt's campus, as a few boxes seen from one corner.
 * It is worked out once for each size of screen. Only its light changes from frame to frame.
 */

/** A block standing on the ground, in feet: its center, half its width and depth, and its height. */
type Block = readonly [x: number, z: number, halfWidth: number, halfDepth: number, height: number]

const crossed = (long: number, short: number, height: number): Block[] => [
  [0, 0, long, short, height],
  [0, 0, short, long, height],
]
const corners = (at: number, half: number, height: number): Block[] =>
  [-at, at].flatMap((x) => [-at, at].map((z): Block => [x, z, half, half, height]))

/** The tower steps in as it rises, with its corners cut away and a small turret on each. */
const BLOCKS: readonly Block[] = [
  [0, 0, 150, 124, 40],
  [0, 0, 104, 84, 84],
  ...crossed(76, 54, 150),
  ...corners(59, 5, 160),
  ...crossed(62, 44, 248),
  ...corners(48, 5, 262),
  ...crossed(51, 36, 340),
  ...corners(40, 4.5, 356),
  ...crossed(42, 30, 424),
  ...corners(33, 4, 442),
  [0, 0, 31, 31, 468],
  ...corners(28, 4, 492),
  [0, 0, 21, 21, 494],
  [0, 0, 13, 13, 505],
]

/** How tall the tower is, and how wide its shaft looks, in feet. */
export const TOWER_HEIGHT = 505
export const TOWER_WIDTH = 150

/** Where the viewer stands: off the corner, a little above the lowest roofs. */
const TURN = 0.66
const DISTANCE = 1150
const EYE = 130

/** The faces of the tower. One looks left and one looks right, so light finds them in turn. */
export const LEFT = 1
export const RIGHT = 2

export type Facade = {
  /** 0 where there is only sky, or the face a pixel shows. */
  face: Uint8Array
  /** How much light the stone gives back, 0 to 1. Piers catch it, and the windows between them don't. */
  stone: Float32Array
  /** 1 for the few windows with a lamp on, 2 for those that light up when the pointer passes, else 0. */
  lamp: Uint8Array
}

/** Draws the tower with its middle at a column and its foot at a row. `scale` is in rows to a foot. */
export function drawTower(columns: number, rows: number, middle: number, foot: number, scale: number): Facade {
  const size = columns * rows
  const facade = { face: new Uint8Array(size), stone: new Float32Array(size), lamp: new Uint8Array(size) }
  if (scale <= 0) return facade

  const [sin, cos] = [Math.sin(TURN), Math.cos(TURN)]
  const reach = 230 * scale
  const [firstX, lastX] = [Math.max(0, Math.floor(middle - reach)), Math.min(columns, Math.ceil(middle + reach))]
  const firstY = Math.max(0, Math.floor(foot - (TOWER_HEIGHT + 90) * scale))
  // Piers stay wide enough to be told apart when the tower is small.
  const bay = Math.max(13, 4.4 / scale)
  const storey = Math.max(13, 4 / scale)

  for (let y = firstY; y < rows; y++) {
    const up = (foot - y - 0.5) / scale - EYE
    for (let x = firstX; x < lastX; x++) {
      const across = (x + 0.5 - middle) / scale
      const [rayX, rayZ] = [-sin * DISTANCE + cos * across, -cos * DISTANCE - sin * across]
      let nearest = Infinity
      let face = 0
      let top = 0
      for (const [blockX, blockZ, halfWidth, halfDepth, height] of BLOCKS) {
        // The viewer only ever sees the two sides that face them.
        const [enterX, enterZ] = [
          (blockX + halfWidth - sin * DISTANCE) / rayX,
          (blockZ + halfDepth - cos * DISTANCE) / rayZ,
        ]
        const enter = Math.max(enterX, enterZ)
        if (enter >= nearest || enter <= 0) continue
        const [leaveX, leaveZ] = [
          (blockX - halfWidth - sin * DISTANCE) / rayX,
          (blockZ - halfDepth - cos * DISTANCE) / rayZ,
        ]
        if (enter >= Math.min(leaveX, leaveZ)) continue
        const level = EYE + up * enter
        if (level < 0 || level > height) continue
        nearest = enter
        face = enterX > enterZ ? RIGHT : LEFT
        top = height
      }
      if (!face) continue

      const at = y * columns + x
      const level = EYE + up * nearest
      const along = face === RIGHT ? cos * DISTANCE + rayZ * nearest : sin * DISTANCE + rayX * nearest
      const column = Math.floor(along / bay + 0.5)
      const between = Math.abs(along / bay + 0.5 - column - 0.5) * 2
      const floor = Math.floor(level / storey)
      const parapet = top - level < 6
      const recess = between < 0.5 && !parapet
      facade.face[at] = face
      // Roof edges are bright and the stone darkens toward the foot of each block.
      facade.stone[at] = parapet ? 0.98 : (recess ? 0.42 : 0.92) * (0.82 + 0.18 * (level / top))
      if (recess && level / storey - floor < 0.6) {
        const chance = scatter(column * 7 + face, floor)
        facade.lamp[at] = chance < 0.045 ? 1 : chance < 0.5 ? 2 : 0
      }
    }
  }
  return facade
}

/** The same number from 0 to 1 every time for the same whole numbers. */
export function scatter(x: number, y: number): number {
  let mixed = Math.imul(x, 374761393) ^ Math.imul(y, 668265263)
  mixed = Math.imul(mixed ^ (mixed >>> 13), 1274126177)
  mixed = Math.imul(mixed ^ (mixed >>> 16), 1911520717)
  return ((mixed ^ (mixed >>> 15)) >>> 0) / 4294967296
}
