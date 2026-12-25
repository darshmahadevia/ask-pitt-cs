const CENTER = 200
const GROUND = 760

/** Vertical strips of one face, from the central shaft out to the lowest corner. */
const STRIPS = [
  { from: 0, to: 66, top: 58, bays: 3 },
  { from: 66, to: 90, top: 176, bays: 1 },
  { from: 90, to: 114, top: 316, bays: 1 },
  { from: 114, to: 140, top: 470, bays: 1 },
  { from: 140, to: 190, top: 622, bays: 2 },
]

const BASE_TOP = 640
const ARCHES = [13, 38, 63, 88, 113, 138, 163]

/** Every window, by distance from the center and height. Negative distances fall on the sunlit face. */
const WINDOWS = STRIPS.flatMap(({ from, to, top, bays }) => {
  const bay = (to - from) / bays
  return Array.from({ length: bays }, (_, index) => from + (index + 0.5) * bay).flatMap((x) =>
    Array.from({ length: Math.floor((540 - top) / 24) }, (_, floor) => top + 16 + floor * 24).flatMap((y) => [
      { x: -x, y },
      { x, y },
    ]),
  )
})

/** The order windows come on: a fixed scatter, so neighbors rarely follow each other. */
const LIGHTING_ORDER = WINDOWS.map((window, index) => ({ ...window, turn: (index * 47 + 29) % 211 })).sort(
  (a, b) => a.turn - b.turn,
)
const ALWAYS_ON = 7
const MOST_ON = 80

type CathedralProps = {
  /** From 0 to 1, how much of the building is awake. */
  glow: number
}

/**
 * The Cathedral of Learning seen corner-on, so one face catches the light and the other falls into
 * shade. Both faces are the same drawing, mirrored.
 */
export function Cathedral({ glow }: CathedralProps) {
  const on = ALWAYS_ON + Math.round(glow * (MOST_ON - ALWAYS_ON))
  return (
    <svg className="cathedral" viewBox="0 0 400 760" aria-hidden="true">
      <g className="face-shade" transform={`translate(${CENTER})`}>
        <Face />
      </g>
      <g className="face-lit" transform={`translate(${CENTER}) scale(-1 1)`}>
        <Face />
      </g>
      <g className="lit-windows">
        {LIGHTING_ORDER.slice(0, MOST_ON).map(({ x, y }, index) => (
          <path key={`${x} ${y}`} data-on={index < on || undefined} d={`M${CENTER + x} ${y}v18`} />
        ))}
      </g>
    </svg>
  )
}

function Face() {
  return (
    <>
      {STRIPS.map(({ from, to, top, bays }) => {
        const bay = (to - from) / bays
        const edges = Array.from({ length: bays + 1 }, (_, index) => from + index * bay)
        return (
          <g key={from}>
            <path className="stone" d={`M${from} ${GROUND}V${top}H${to}V${GROUND}z`} />
            {edges.slice(1).map((x) => (
              <path key={x} className="windows" d={`M${x - bay / 2} ${top + 16}V${GROUND}`} />
            ))}
            {edges.map((x) => (
              <path key={x} className="pier" d={pier(x, top)} />
            ))}
          </g>
        )
      })}
      <path className="stone" d={`M0 ${GROUND}V${BASE_TOP}H190V${GROUND}z`} />
      {ARCHES.map((x) => (
        <path key={x} className="arch" d={lancet(x, 8, BASE_TOP + 24)} />
      ))}
      <path className="pier" d={`M0 ${BASE_TOP}H190v5H0z`} />
      {[0, ...ARCHES].map((x, index) => (
        <path key={x} className="pier" d={pier(index === 0 ? 0 : x + 12.5, BASE_TOP)} />
      ))}
    </>
  )
}

/** A buttress that rises past the roofline and ends in a pinnacle. */
function pier(x: number, top: number): string {
  return `M${x - 2} ${GROUND}V${top - 6}l2 -14l2 14V${GROUND}z`
}

function lancet(x: number, halfWidth: number, top: number): string {
  const spring = top + halfWidth * 2
  return `M${x - halfWidth} ${GROUND}V${spring}Q${x - halfWidth} ${top + 5} ${x} ${top}Q${x + halfWidth} ${top + 5} ${x + halfWidth} ${spring}V${GROUND}z`
}
