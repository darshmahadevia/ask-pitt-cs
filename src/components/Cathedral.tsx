/** The Cathedral of Learning in elevation, with one lit window. Half is drawn, then mirrored. */
export function Cathedral() {
  return (
    <svg className="cathedral" viewBox="0 0 160 280" aria-hidden="true">
      <defs>
        <g id="cathedral-half">
          <path d="M4 280V240l2.5-7 2.5 7H31V174l2.5-8 2.5 8h6V106l2.5-9 2.5 9h5V34l3-12 3 12h5V20l2.5-9 2.5 9H80" />
          <path d="M4 240H80M31 174v66M42 106v134M52 34v206M64 34v206" />
          <path d="M11 280v-20l4-7 4 7v20M25 280v-20l4-7 4 7v20M39 280v-20l4-7 4 7v20M53 280v-20l4-7 4 7v20M69 280v-23l11-14" />
          <path className="cathedral-windows" d="M36.5 184v50M47 116v118M58 44v190M70 28v206M76 28v206" />
        </g>
      </defs>
      <use href="#cathedral-half" />
      <use href="#cathedral-half" transform="matrix(-1 0 0 1 160 0)" />
      <path className="cathedral-lit" d="M102 88v5" />
    </svg>
  )
}
