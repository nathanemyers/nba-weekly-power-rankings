import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import LastUpdated from './LastUpdated'

afterEach(cleanup)

describe('LastUpdated', () => {
  it('shows the full date as ordinary text', () => {
    const { container } = render(<LastUpdated date="2026-12-11" />)
    expect(container.textContent).toBe('Last updated: December 11, 2026')
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
  })

  it('shows nothing without a date', () => {
    const { container } = render(<LastUpdated />)
    expect(container).toBeEmptyDOMElement()
  })
})
