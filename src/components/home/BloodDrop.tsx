export default function BloodDrop() {
  return (
    <svg role="img" aria-label="A single drop of blood, lit against a dark background" viewBox="0 0 600 720" className="block h-full w-full" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="drop-body" cx="0.36" cy="0.62" r="0.72">
          <stop offset="0" stopColor="#e8252b"/>
          <stop offset="0.38" stopColor="#b80f19"/>
          <stop offset="0.75" stopColor="#68050e"/>
          <stop offset="1" stopColor="#2f0207"/>
        </radialGradient>
        <radialGradient id="drop-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#8e0c17" stopOpacity="0.75"/>
          <stop offset="0.55" stopColor="#5a0710" stopOpacity="0.3"/>
          <stop offset="1" stopColor="#22040a" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="drop-bounce" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ff6a5e" stopOpacity="0.8"/>
          <stop offset="1" stopColor="#ff6a5e" stopOpacity="0"/>
        </radialGradient>
        <linearGradient id="drop-spec" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95"/>
          <stop offset="1" stopColor="#ffd9d6" stopOpacity="0.05"/>
        </linearGradient>
        <filter id="drop-b1" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5"/>
        </filter>
        <filter id="drop-b2" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="16"/>
        </filter>
        <clipPath id="drop-c">
          <path d="M300 70C318 150 470 300 470 445C470 545 394 618 300 618C206 618 130 545 130 445C130 300 282 150 300 70Z"/>
        </clipPath>
      </defs>
      <ellipse cx="300" cy="400" rx="300" ry="320" fill="url(#drop-glow)"/>
      <ellipse cx="300" cy="660" rx="130" ry="14" fill="#d3202a" opacity="0.35" filter="url(#drop-b2)"/>
      <path d="M300 70C318 150 470 300 470 445C470 545 394 618 300 618C206 618 130 545 130 445C130 300 282 150 300 70Z" fill="url(#drop-body)"/>
      <g clipPath="url(#drop-c)">
        <ellipse cx="365" cy="585" rx="120" ry="52" fill="url(#drop-bounce)"/>
        <path d="M300 70C318 150 470 300 470 445C470 545 394 618 300 618" fill="none" stroke="#ff8d84" strokeWidth="7" opacity="0.6" filter="url(#drop-b1)"/>
        <path d="M262 205C215 275 172 350 170 425C169 452 190 452 196 428C212 350 246 290 274 226C282 204 272 192 262 205Z" fill="url(#drop-spec)" filter="url(#drop-b1)" opacity="0.85"/>
        <ellipse cx="196" cy="488" rx="11" ry="18" fill="#fff" opacity="0.65" filter="url(#drop-b1)" transform="rotate(-18 196 488)"/>
      </g>
    </svg>
  )
}
