import { useId, type ReactNode } from 'react'
import { cn } from 'cn'

export const DOT_SIZE = 5

export type LineBand = {
  name: string
  top: number
  bottom: number
  className: string
}

interface BandedLineProps {
  d: string
  // Zero-length segments, drawn thicker so a lone point is easy to see
  dots?: string
  bands: LineBand[]
  width: number
  height: number
  className?: string
  children?: ReactNode
}

/** A small line graph whose color depends on height; children are drawn beneath the line. */
export default function BandedLine(props: BandedLineProps) {
  const { d, bands, width, height } = props
  const clipId = useId().replace(/[^a-zA-Z0-9_-]/g, '')

  return (
    // A size-* class opts out of library icon sizing, and preserveAspectRatio none lets callers stretch the line
    <svg
      className={cn('size-auto shrink-0', props.className)}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        {bands.map((band) => (
          <clipPath key={band.name} id={`${clipId}-${band.name}`}>
            <rect
              x={0}
              y={band.top}
              width={width}
              height={band.bottom - band.top}
            />
          </clipPath>
        ))}
      </defs>
      {props.children}
      {/* Safari misplaces gradients on non-scaling strokes, so each band is a solid line clipped to its slice */}
      {bands.map((band) => (
        <path
          key={band.name}
          data-band={band.name}
          d={d}
          clipPath={`url(#${clipId}-${band.name})`}
          className={band.className}
          fill="none"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {props.dots &&
        bands.map((band) => (
          <path
            key={band.name}
            data-dots={band.name}
            d={props.dots}
            clipPath={`url(#${clipId}-${band.name})`}
            className={band.className}
            fill="none"
            strokeWidth={DOT_SIZE}
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
          />
        ))}
    </svg>
  )
}
