import { useEffect, useState } from 'react'

/** True when the device has a real hover pointer (desktop/trackpad), false on phones/tablets. */
export function usePrefersHover() {
  const [prefersHover, setPrefersHover] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => setPrefersHover(query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  return prefersHover
}
