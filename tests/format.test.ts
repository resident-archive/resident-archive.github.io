import { describe, expect, it } from 'vitest'
import { n, splitName, timeAgo } from '../src/lib/format'

describe('splitName', () => {
  it('splits at the first " - ": titles can contain one, artists cannot', () => {
    expect(splitName('Chris Carrier, Hector Morales - Love Supreme - Original')).toEqual({
      artists: 'Chris Carrier, Hector Morales', title: 'Love Supreme - Original',
    })
  })
  it('keeps a name without artists whole', () => {
    expect(splitName('Untitled')).toEqual({ title: 'Untitled', artists: '' })
    expect(splitName(' - Title')).toEqual({ title: ' - Title', artists: '' })
  })
})

describe('timeAgo', () => {
  const now = 1_800_000_000
  it.each([
    [0, 'just now'], [59, 'just now'], [4 * 60, '4 minutes ago'], [3600, '1 hour ago'],
    [86400, 'yesterday'], [3 * 86400, '3 days ago'], [400 * 86400, 'last year'],
  ])('%i seconds ago reads "%s"', (ago, text) => expect(timeAgo(now - ago, now)).toBe(text))
  it('treats a clock ahead of the browser as just now', () => expect(timeAgo(now + 30, now)).toBe('just now'))
})

it('formats counts with commas', () => expect(n(861704)).toBe('861,704'))
