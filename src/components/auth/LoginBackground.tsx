import styles from "./LoginBackground.module.css"

// Positions use the same 1600 x 900 canvas as public/login-map.svg.
// They are decoration only, not real BloodBond locations.
// The drops grow one at a time, in this order.
const DROPS = [
  { x: 860, y: 398 },
  { x: 433, y: 518 },
  { x: 971, y: 378 },
  { x: 675, y: 274 },
  { x: 1045, y: 557 },
  { x: 181, y: 279 },
  { x: 662, y: 447 },
  { x: 1024, y: 241 },
  { x: 312, y: 345 },
  { x: 685, y: 560 },
]

// Each drop's turn is 10% of the cycle in LoginBackground.module.css,
// so changing the number of drops means changing those percentages too.
const TURN_SECONDS = 2.4
const CYCLE_SECONDS = TURN_SECONDS * DROPS.length

// Light reaches the growing drop from the one before it and from two others.
const SOURCE_OFFSETS = [DROPS.length - 1, 3, 6]

type Point = { x: number; y: number }

// The negative delay starts every drop inside the same running cycle.
function turnTiming(index: number) {
  return { animationDuration: `${CYCLE_SECONDS}s`, animationDelay: `${(index * TURN_SECONDS - CYCLE_SECONDS).toFixed(1)}s` }
}

function curve(from: Point, to: Point) {
  const bend = to.x >= from.x ? 0.22 : -0.22
  const midX = (from.x + to.x) / 2 + (to.y - from.y) * bend
  const midY = (from.y + to.y) / 2 - (to.x - from.x) * bend
  return `M${from.x} ${from.y}Q${Math.round(midX)} ${Math.round(midY)} ${to.x} ${to.y}`
}

function Drop({ x, y, index }: Point & { index: number }) {
  const timing = turnTiming(index)

  return (
    <g transform={`translate(${x} ${y}) scale(.7)`}>
      <ellipse rx="26" ry="8" fill="none" stroke="#ff3a42" strokeOpacity=".4" strokeWidth="1.4" />
      <ellipse className={styles.ripple} style={timing} rx="40" ry="12" />
      <g className={styles.drop} style={timing}>
        <circle cy="-22" r="46" fill="url(#login-drop-glow)" />
        <path
          d="M0 -58C3 -44 19 -29 19 -14A19 19 0 0 1 -19 -14C-19 -29 -3 -44 0 -58Z"
          fill="url(#login-drop-body)"
          stroke="#ff7a72"
          strokeWidth="1.2"
        />
        <path d="M-4 -38C-10 -29 -13 -22 -13 -14" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </g>
  )
}

export default function LoginBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-[#050001]">
      <div className="absolute inset-0 opacity-50 lg:opacity-100">
        <img src="/login-map.svg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <defs>
            <radialGradient id="login-drop-body" cx=".38" cy=".6" r=".7">
              <stop offset="0" stopColor="#ff3b3f" />
              <stop offset=".5" stopColor="#d30d18" />
              <stop offset="1" stopColor="#6d040c" />
            </radialGradient>
            <radialGradient id="login-drop-glow">
              <stop offset="0" stopColor="#ff1a26" stopOpacity=".55" />
              <stop offset="1" stopColor="#ff1a26" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="login-horizon-glow">
              <stop offset="0" stopColor="#ff2a33" stopOpacity=".6" />
              <stop offset="1" stopColor="#ff2a33" stopOpacity="0" />
            </radialGradient>
          </defs>

          <ellipse className={styles.horizon} cx="780" cy="666" rx="520" ry="60" fill="url(#login-horizon-glow)" />

          {DROPS.map((target, i) =>
            SOURCE_OFFSETS.map((offset) => {
              const path = curve(DROPS[(i + offset) % DROPS.length], target)
              return (
                <g key={`${i}-${offset}`} fill="none" strokeLinecap="round">
                  <path className={styles.line} style={turnTiming(i)} d={path} />
                  <path className={styles.light} style={turnTiming(i)} d={path} pathLength={100} />
                </g>
              )
            }),
          )}

          {DROPS.map((drop, i) => (
            <Drop key={i} {...drop} index={i} />
          ))}
        </svg>
      </div>

      <div className="absolute bottom-8 left-10 hidden items-center gap-3 lg:flex">
        <p className="text-2xl italic text-white/90 xl:text-3xl">
          Together for a <span className="font-bold text-[#ff2a33]">Healthier</span> World...
        </p>
        <svg viewBox="0 0 260 70" className="h-14 w-52" fill="none" stroke="#ff2a33" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M2 40H52L59 32L66 40L74 6L83 66L91 34L98 40H150C146 28 156 16 168 22C172 24 174 27 176 30C178 27 180 24 184 22C196 16 208 30 198 42C192 49 184 55 176 62C168 55 156 47 150 40"
            strokeOpacity=".3"
          />
          <path
            className={styles.heartbeat}
            pathLength={100}
            d="M2 40H52L59 32L66 40L74 6L83 66L91 34L98 40H150C146 28 156 16 168 22C172 24 174 27 176 30C178 27 180 24 184 22C196 16 208 30 198 42C192 49 184 55 176 62C168 55 156 47 150 40"
          />
        </svg>
      </div>
    </div>
  )
}
