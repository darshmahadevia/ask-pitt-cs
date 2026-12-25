import type { CSSProperties } from "react"
import { Cathedral } from "./Cathedral"

/** Stars as [across %, down %, radius], kept to the dark top of the sky and away from the headline. */
const STARS = [
  [4, 22, 1.1], [9, 9, 0.8], [13, 34, 0.9], [16, 16, 1.3], [21, 29, 0.7], [28, 8, 0.9], [34, 6, 0.7],
  [41, 5, 1], [47, 9, 0.7], [55, 6, 0.9], [61, 9, 0.7], [67, 8, 1.2], [79, 21, 0.8], [76, 34, 1],
  [82, 11, 0.8], [86, 24, 1.3], [91, 7, 0.9], [94, 33, 0.8], [97, 17, 1],
] as const

type SkylineProps = {
  /** From 0 to 1, how many of the Cathedral's windows are on. */
  glow: number
}

/** Dawn over Oakland, with the Cathedral of Learning rising out of the fog. Purely decorative. */
export function Skyline({ glow }: SkylineProps) {
  return (
    <div className="skyline" aria-hidden="true">
      <svg className="stars">
        {STARS.map(([x, y, r], index) => (
          <circle
            key={x}
            className={y > 9 ? "low" : undefined}
            cx={`${x}%`}
            cy={`${y}%`}
            r={r}
            style={{ "--twinkle": index % 5 } as CSSProperties}
          />
        ))}
      </svg>
      <svg className="rooftops" viewBox="0 0 1600 240" preserveAspectRatio="xMidYMax slice">
        <path
          className="hills"
          d="M0 240V132C110 108 190 96 300 112S520 150 640 128 860 84 990 104s210 44 330 22 190-34 280-20V240z"
        />
        {/* Rowhouses, Heinz Chapel and its spire, then the stepped roof of Soldiers and Sailors. */}
        <path
          className="roofs"
          d="M0 240V176h54v-14l22-16 22 16v14h46v-22h62v22h36v-30l20-14 20 14v30h50v-16h74v16h40v-34h58v34h30v-18h22v-22l24-26 5-62 5 62 24 26v22h26v18h40v-12h72v12h250v-20h70v-16h20v-14h20v-16l44-30 44 30v16h20v14h20v16h40v20h44v-26h64v26h32v-14l22-16 22 16v14h40v-24h70v24h36v-14l20-14 20 14v14h54V240z"
        />
      </svg>
      <Cathedral glow={glow} />
      <div className="fog" />
      <div className="fog" />
    </div>
  )
}
