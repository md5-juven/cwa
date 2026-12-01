import { useRef, type MouseEvent, type PointerEvent, type TouchEvent } from 'react'

const MOVE_THRESHOLD_PX = 12

/**
 * iPad-safe tap helper.
 * - Ignores gestures that moved (scrolls) so lifting a finger over a control
 *   after scrolling does not fire the action.
 * - Does NOT preventDefault on touchend (that was yanking scroll/focus to
 *   inputs at the top of the form on iOS).
 * - Latches briefly so the synthesized click after touchend cannot double-fire.
 */
export function useTap(handler: () => void) {
  const lockUntil = useRef(0)
  const start = useRef<{ x: number; y: number } | null>(null)

  const recordStart = (x: number, y: number) => {
    start.current = { x, y }
  }

  const wasScroll = (x: number, y: number) => {
    if (!start.current) return false
    return (
      Math.abs(x - start.current.x) > MOVE_THRESHOLD_PX ||
      Math.abs(y - start.current.y) > MOVE_THRESHOLD_PX
    )
  }

  const run = () => {
    const now = Date.now()
    if (now < lockUntil.current) return false
    lockUntil.current = now + 450
    handler()
    return true
  }

  return {
    onTouchStart: (event: TouchEvent) => {
      const touch = event.changedTouches[0] ?? event.touches[0]
      if (touch) recordStart(touch.clientX, touch.clientY)
    },
    onPointerDown: (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      recordStart(event.clientX, event.clientY)
    },
    onTouchEnd: (event: TouchEvent) => {
      const touch = event.changedTouches[0]
      if (!touch) return
      if (wasScroll(touch.clientX, touch.clientY)) {
        start.current = null
        return
      }
      start.current = null
      run()
    },
    onPointerUp: (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      if (event.pointerType === 'mouse' && event.button !== 0) return
      if (wasScroll(event.clientX, event.clientY)) {
        start.current = null
        return
      }
      start.current = null
      run()
    },
    onClick: (event: MouseEvent) => {
      // Suppress the ghost click that follows a handled touchend/pointerup
      if (Date.now() < lockUntil.current) {
        event.preventDefault()
        event.stopPropagation()
        return
      }
      run()
    },
  }
}
