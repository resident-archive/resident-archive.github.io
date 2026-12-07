import { useEffect } from 'react'
import { applyHead, type Head } from './head'

/** Keeps <title> and the meta tags in step after client-side navigation; the prerender writes them for the first load */
export function useHead(head: Head) {
  useEffect(() => applyHead(head), [head.path, head.title])
}
