import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import BpmMinimap from './BpmMinimap'
import type { CareerSeason } from 'schemas/draftClass'

afterEach(cleanup)

const season = (
  name: string,
  bpm: number | null,
  rest: Partial<CareerSeason> = {}
): CareerSeason => ({ season: name, g: 50, mpg: 20, bpm, ...rest })
const SMALL = { g: 3 }

function paths(seasons: CareerSeason[], latestSeason = '2012-13') {
  const { container } = render(
    <BpmMinimap
      seasons={seasons}
      draftYear={2009}
      latestSeason={latestSeason}
    />
  )
  const d = (selector: string) =>
    container.querySelector(selector)?.getAttribute('d') ?? ''
  return {
    rated: d('[data-band="elite"]'),
    dots: d('[data-dots="elite"]'),
    muted: d('[data-unrated="line"]'),
    mutedDots: d('[data-unrated="dots"]'),
  }
}
const points = (d: string) => d.replace(/[ML]/g, '').split(' ')

describe('BpmMinimap', () => {
  it('puts the same season and BPM in the same place for every player', () => {
    const long = paths([
      season('2009-10', 10),
      season('2010-11', 15),
      season('2011-12', 20),
    ])
    const short = paths([season('2010-11', 15), season('2011-12', 5)])
    expect(points(long.rated)[1]).toBe(points(short.rated)[0])
  })

  it('draws values beyond the scale at its edge', () => {
    const { rated } = paths([season('2009-10', 40), season('2010-11', -20)])
    expect(rated).toMatch(/^M3,3 L[\d.]+,37$/)
  })

  it('draws a negative season lower than one at 0', () => {
    const { rated } = paths([season('2009-10', 0), season('2010-11', -3)])
    const [zero, negative] = points(rated).map((at) => Number(at.split(',')[1]))
    expect(negative).toBeGreaterThan(zero)
    expect(negative).toBeLessThan(37)
  })

  it('breaks the line at missed seasons and seasons with no BPM', () => {
    const missed = paths([
      season('2009-10', 10),
      season('2010-11', 10),
      season('2012-13', 10),
    ])
    expect(points(missed.rated)).toHaveLength(2)
    expect(missed.dots).toMatch(/^M\S+ L\S+$/)
    const unknown = paths([
      season('2009-10', 10),
      season('2010-11', null),
      season('2011-12', 10),
    ])
    expect(unknown.rated).toBe('')
    expect(unknown.dots.match(/M/g)).toHaveLength(2)
  })

  it('draws a lone season as a dot, even when it is the only possible one', () => {
    expect(paths([season('2009-10', 30)], '2009-10')).toEqual({
      rated: '',
      dots: 'M3,3 L3,3',
      muted: '',
      mutedDots: '',
    })
    cleanup()
    const small = paths([season('2009-10', 30, SMALL)])
    expect(small.mutedDots).toBe('M3,3 L3,3')
    expect(small.dots).toBe('')
  })

  it('mutes small samples and the lines that touch them', () => {
    const { rated, muted } = paths([
      season('2009-10', 10),
      season('2010-11', 12),
      season('2011-12', 30, SMALL),
    ])
    expect(points(rated)).toHaveLength(2)
    expect(points(muted)).toHaveLength(2)
    expect(points(muted)[0]).toBe(points(rated)[1])
  })

  it('keeps a colored dot for a rated season between small samples', () => {
    const { dots, muted } = paths([
      season('2009-10', 5, SMALL),
      season('2010-11', 12),
      season('2011-12', 5, SMALL),
    ])
    expect(points(muted)).toHaveLength(3)
    expect(dots).toMatch(/^M(\S+) L\1$/)
  })

  it('describes the career in words, taking the best from rated seasons', () => {
    paths([season('2009-10', 8.5), season('2010-11', 40, SMALL)])
    expect(
      screen.getByText(
        'Box Plus/Minus by season, 2009-10 to 2010-11. Best 8.5 in 2009-10.'
      )
    ).toBeInTheDocument()
    cleanup()
    paths([season('2009-10', -3.1), season('2010-11', -1.2)])
    expect(screen.getByText(/Best -1\.2 in 2010-11\.$/)).toBeInTheDocument()
    cleanup()
    paths([season('2009-10', 40, SMALL)])
    expect(
      screen.getByText('Box Plus/Minus by season, 2009-10.')
    ).toBeInTheDocument()
  })
})
