interface LogoProps {
  variant?: 'full' | 'icon'
  size?: 'sm' | 'md' | 'lg'
  light?: boolean
}

export function Logo({ variant = 'icon', size = 'md', light = false }: LogoProps) {
  const sizeMap = {
    sm: 24,
    md: 32,
    lg: 48,
  }

  const iconSize = sizeMap[size]
  const textSizeClass = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  }[size]

  const color = light ? '#ffffff' : 'currentColor'

  const spoonForkSVG = (
    <svg
      viewBox="0 0 48 48"
      width={iconSize}
      height={iconSize}
      fill="none"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Spoon (left) */}
      <path d="M 12 8 Q 8 8 8 12 Q 8 18 12 22 L 12 40" />
      <ellipse cx="12" cy="12" rx="4" ry="5" />

      {/* Fork (right) */}
      <path d="M 36 8 L 36 22 Q 36 24 34 24 M 36 8 L 38 8 Q 40 8 40 10 L 40 22 Q 40 24 38 24 M 36 8 L 36 40" />
      <line x1="30" y1="22" x2="42" y2="22" strokeWidth="1.5" />
    </svg>
  )

  if (variant === 'icon') {
    return spoonForkSVG
  }

  return (
    <div className="flex items-center gap-2">
      {spoonForkSVG}
      <span className={`font-bold tracking-tight ${textSizeClass}`}>
        <span className="text-gradient-accent">Crave</span>
      </span>
    </div>
  )
}
