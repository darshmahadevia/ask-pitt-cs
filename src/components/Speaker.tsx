/** The Cathedral in sixteen pixels a side, floor by floor from the top: [first column, width, rows]. */
const FLOORS = [
  [7, 2, 1],
  [6, 4, 3],
  [5, 6, 5],
  [4, 8, 4],
  [2, 12, 2],
] as const

/** Where a light is on. */
const LIT = "M7 3h1v2h-1zM9 6h1v2h-1zM6 8h1v2h-1zM8 11h1v2h-1zM5 12h1v2h-1z"

/** The tower that marks each reply, the way a chat shows who is speaking. */
export function Speaker() {
  let y = 1
  const tower = FLOORS.map(([x, width, rows]) => {
    const floor = `M${x} ${y}h${width}v${rows}h-${width}z`
    y += rows
    return floor
  }).join("")
  return (
    <svg className="speaker" viewBox="-1 -0.5 18 18" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#fff" d={tower} />
      <path fill="var(--gold)" d={LIT} />
    </svg>
  )
}
