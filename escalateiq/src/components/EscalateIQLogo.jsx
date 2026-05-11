export default function EscalateIQLogo({ size = 28, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="logoGold" x1="0" y1="0" x2="512" y2="512" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
        <linearGradient id="logoGlow" x1="256" y1="80" x2="256" y2="440" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
        </linearGradient>
        <filter id="goldGlow">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Background — solid noir with subtle gold border */}
      <rect width="512" height="512" rx="120" fill="#09090B" />
      <rect x="3" y="3" width="506" height="506" rx="117" fill="none" stroke="url(#logoGold)" strokeOpacity="0.12" strokeWidth="1.5" />

      {/* Shield — refined, thinner strokes */}
      <path
        d="M256 96 L376 152 C376 152 382 274 256 396 C130 274 136 152 136 152 Z"
        fill="url(#logoGlow)"
      />
      <path
        d="M256 96 L376 152 C376 152 382 274 256 396 C130 274 136 152 136 152 Z"
        fill="none"
        stroke="url(#logoGold)"
        strokeWidth="8"
        strokeLinejoin="round"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Escalation bars — clean, geometric, ascending */}
      <rect x="190" y="300" width="24" height="44" rx="5" fill="#8B5CF6" opacity="0.35" />
      <rect x="230" y="265" width="24" height="79" rx="5" fill="#8B5CF6" opacity="0.5" />
      <rect x="270" y="225" width="24" height="119" rx="5" fill="#8B5CF6" opacity="0.7" />
      <rect x="310" y="180" width="24" height="164" rx="5" fill="url(#logoGold)" />

      {/* AI core node — sophisticated double ring */}
      <circle cx="256" cy="148" r="20" fill="none" stroke="#8B5CF6" strokeWidth="2" opacity="0.25" />
      <circle cx="256" cy="148" r="14" fill="#09090B" stroke="url(#logoGold)" strokeWidth="3.5" />
      <circle cx="256" cy="148" r="5" fill="#8B5CF6" filter="url(#goldGlow)" />

      {/* Neural lines — minimal, elegant */}
      <line x1="256" y1="168" x2="202" y2="295" stroke="#8B5CF6" strokeWidth="1.5" strokeOpacity="0.15" />
      <line x1="256" y1="168" x2="242" y2="260" stroke="#8B5CF6" strokeWidth="1.5" strokeOpacity="0.2" />
      <line x1="256" y1="168" x2="282" y2="220" stroke="#8B5CF6" strokeWidth="1.5" strokeOpacity="0.2" />
      <line x1="256" y1="168" x2="322" y2="175" stroke="#8B5CF6" strokeWidth="1.5" strokeOpacity="0.15" />

      {/* Small data nodes */}
      <circle cx="222" cy="230" r="3" fill="#8B5CF6" opacity="0.3" />
      <circle cx="290" cy="196" r="3" fill="#8B5CF6" opacity="0.3" />
    </svg>
  )
}
