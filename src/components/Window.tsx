import { ORDER } from "../pixels"

const [COLUMNS, ROWS] = [8, 10]
/** The window fills with light in this many steps. */
const STEPS = 8

/** The pixels that light up at each step, from the sill to the point of the arch, scattered at the edge. */
const LIGHT = Array.from({ length: STEPS }, (_, step) => {
  let path = ""
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLUMNS; x++) {
      const turn = ((ROWS - 1 - y) / ROWS) * 0.78 + ORDER[(y & 7) * 8 + (x & 7)]! * 0.22
      if (Math.min(STEPS - 1, Math.floor(turn * STEPS)) === step) path += `M${x} ${y}h1v1h-1z`
    }
  }
  return path
})

/**
 * The window that marks a citation, lit as far as Pitt's pages settle the question: `lit` runs from 0 to 1.
 * Without it, the light rises again and again, for while pages are searched. styles.css cuts out the arch.
 */
export function Window({ lit }: { lit?: number }) {
  return (
    <svg
      className="window"
      viewBox={`0 0 ${COLUMNS} ${ROWS}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      data-searching={lit === undefined || undefined}
    >
      <path className="glass" d={`M0 0h${COLUMNS}v${ROWS}h-${COLUMNS}z`} />
      {LIGHT.map((path, step) => (
        <path
          key={step}
          className="light"
          d={path}
          style={lit === undefined ? { animationDelay: `${step * 70}ms` } : { opacity: step < lit * STEPS ? 1 : 0 }}
        />
      ))}
    </svg>
  )
}
