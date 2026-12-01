import { useRef, type MouseEvent, type PointerEvent, type TouchEvent } from 'react'

/**
 * iPad Safari often swallows the first `click`. Prefer touchend / pointerup,
 * and latch so the synthesized click afterward cannot double-fire.
 */
export function useTap(handler: () => void) {
  const lockUntil = useRef(0)

  const run = (event: { preventDefault(): void; stopPropagation(): void }) => {
    const now = Date.now()
    if (now < lockUntil.current) {
      event.preventDefault()
      event.stopPropagation()
      return
    }
    lockUntil.current = now + 450
    event.preventDefault()
    event.stopPropagation()
    handler()
  }

  return {
    onTouchEnd: (event: TouchEvent) => {
      // Real finger on iOS — most reliable path
      if (event.changedTouches.length === 0) return
      run(event)
    },
    onPointerUp: (event: PointerEvent) => {
      // Skip touch pointers — touchend already handled them
      if (event.pointerType === 'touch') return
      if (event.pointerType === 'mouse' && event.button !== 0) return
      run(event)
    },
    onClick: (event: MouseEvent) => {
      run(event)
    },
  }
}
