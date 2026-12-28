import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import FriendCard from './FriendCard.jsx'
import { renderWithProviders } from '../test/render.jsx'
import { friend } from '../test/fixtures.js'

describe('FriendCard', () => {
  it('capitalises language names', () => {
    renderWithProviders(<FriendCard friend={friend} />)
    expect(screen.getByText('Native: Spanish')).toBeInTheDocument()
    expect(screen.getByText('Learning: English')).toBeInTheDocument()
  })
})
