import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

// No network in tests: the live stats and GitHub stars keep their build-time values
vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))))
afterEach(cleanup)
