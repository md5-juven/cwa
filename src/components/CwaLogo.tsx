import { cn } from '@/lib/utils'

type CwaLogoProps = {
  className?: string
  size?: number | string
  title?: string
}

/**
 * Road geometry for CWA.
 * A: legs only — the curved road-arrow is the crossbar, with a knockout
 * so it reads as passing through the right leg (matches design reference).
 */
function CwaWordmarkPaths() {
  // Arrow centerline: bottom-left of A → arc through mid → horizontal exit
  const arrowPath =
    'M 111 39 C 118 39.5 123 36 126.5 29.5 C 130 23.5 136 20.5 146 20.5 L 152 20.5'

  return (
    <>
      <g
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* C */}
        <path d="M34 10.5 A 15.5 15.5 0 1 0 34 37.5" strokeWidth="9" />

        {/* W */}
        <path d="M48 11 L60.5 37.5 L73 11 L85.5 37.5 L98 11" strokeWidth="8.5" />

        {/* A — legs only (no flat bar; arrow is the crossbar) */}
        <path d="M112 38.5 L126 10.5" strokeWidth="8.5" />
        <path d="M126 10.5 L140 38.5" strokeWidth="8.5" />
      </g>

      {/* Knockout halo under arrow — punches a gap through the A */}
      <path
        d={arrowPath}
        fill="none"
        className="stroke-background"
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Arrow road body */}
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d={arrowPath} strokeWidth="6.5" />
        {/* Horizontal arrowhead pointing right */}
        <path
          d="M150.5 14.5 L161 20.5 L150.5 26.5 Z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </g>

      {/* Dashed centerlines */}
      <g
        fill="none"
        className="stroke-background"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M33.2 12.2 A 13.2 13.2 0 1 0 33.2 35.8"
          strokeWidth="1.35"
          strokeDasharray="2.4 2.6"
        />
        <path
          d="M50.2 13.2 L60.5 35.2 L73 13.2 L85.5 35.2 L95.8 13.2"
          strokeWidth="1.35"
          strokeDasharray="2.4 2.6"
        />
        {/* A legs */}
        <path
          d="M114.4 35.8 L125.2 14"
          strokeWidth="1.35"
          strokeDasharray="2.4 2.6"
        />
        <path
          d="M126.8 14 L137.6 35.8"
          strokeWidth="1.35"
          strokeDasharray="2.4 2.6"
        />
        {/* Arrow dash */}
        <path
          d="M113 38.5 C118.5 39 123 35.5 126.2 29.5 C129.5 23.8 135.5 21.2 145.5 20.5 L150 20.5"
          strokeWidth="1.2"
          strokeDasharray="2.2 2.5"
        />
      </g>
    </>
  )
}

export function CwaLogo({
  className,
  size = 32,
  title = 'CWA',
}: CwaLogoProps) {
  const heightPx = typeof size === 'number' ? size : Number.parseFloat(size) || 32
  const widthPx = Math.round(heightPx * (168 / 48))

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 168 48"
      width={widthPx}
      height={heightPx}
      role="img"
      aria-label={title}
      className={cn('inline-block max-w-full shrink-0 text-foreground', className)}
      preserveAspectRatio="xMidYMid meet"
    >
      <title>{title}</title>
      <CwaWordmarkPaths />
    </svg>
  )
}

export function CwaMark({
  className,
  size = 32,
}: {
  className?: string
  size?: number | string
}) {
  const dim = typeof size === 'number' ? `${size}px` : size
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 168 48"
      width={dim}
      height={dim}
      role="img"
      aria-label="CWA"
      className={cn('inline-block shrink-0 text-foreground', className)}
      preserveAspectRatio="xMidYMid meet"
    >
      <title>CWA</title>
      <CwaWordmarkPaths />
    </svg>
  )
}

export function BrandLogo({
  size = 'md',
  className,
}: {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const map = { sm: 28, md: 36, lg: 56 } as const
  return <CwaLogo size={map[size]} className={className} />
}
