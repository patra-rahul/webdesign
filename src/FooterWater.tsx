import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { waterSurface } from './water'

export function FooterWater() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (
      !window.matchMedia ||
      !window.IntersectionObserver ||
      !window.ResizeObserver
    )
      return
    const canvas = ref.current!
    const footer = canvas.parentElement!
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const context = canvas.getContext('2d')
      if (!context) return

      let surface: ReturnType<typeof waterSurface>
      let image: ImageData
      let spacing = 1
      let visible = false
      let time = 0
      let elapsed = 0
      let last: { x: number; y: number } | null = null

      const resize = () => {
        if (!visible) return
        const { clientWidth: width, clientHeight: height } = canvas
        // Bound the simulation cost independently of screen pixel density.
        spacing = Math.max(1, Math.sqrt((width * height) / 350000))
        const cols = Math.max(2, Math.round(width / spacing))
        const rows = Math.max(2, Math.round(height / spacing))
        if (image?.width === cols && image.height === rows) return
        canvas.width = cols
        canvas.height = rows
        image = context.createImageData(cols, rows)
        surface = waterSurface(cols, rows, spacing)
        last = null
      }

      const draw = (_: number, delta: number) => {
        elapsed += delta
        if (elapsed < 14) return
        const dt = Math.min(elapsed / 1000, 0.05)
        elapsed = 0
        time += dt
        surface.render(image.data, time, dt)
        context.putImageData(image, 0, 0)
      }

      function ripple(event: PointerEvent) {
        if (!visible) return
        const rect = canvas.getBoundingClientRect()
        const x = event.clientX - rect.left
        const y = event.clientY - rect.top
        if (!last) {
          surface.disturb(x / spacing, y / spacing, 3.7)
          last = { x, y }
          return
        }

        // Sample by distance so fast swipes produce a continuous wake and
        // high-frequency mice don't produce disproportionately large waves.
        const dx = x - last.x
        const dy = y - last.y
        const distance = Math.hypot(dx, dy)
        if (distance < 5) return
        const count = Math.min(32, Math.ceil(distance / 5))
        const strength = Math.min(0.45, (distance / count) * 0.065)
        for (let i = 1; i <= count; i++) {
          surface.disturb(
            (last.x + (dx * i) / count) / spacing,
            (last.y + (dy * i) / count) / spacing,
            strength,
          )
        }
        last = { x, y }
      }

      function leave() {
        last = null
      }

      const visibility = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        if (visible) {
          resize()
          gsap.ticker.add(draw)
        } else {
          gsap.ticker.remove(draw)
          leave()
        }
      })
      const sizes = new ResizeObserver(resize)
      visibility.observe(footer)
      sizes.observe(canvas)
      footer.addEventListener('pointerenter', ripple)
      footer.addEventListener('pointermove', ripple)
      footer.addEventListener('pointerleave', leave)
      footer.addEventListener('pointercancel', leave)

      return () => {
        gsap.ticker.remove(draw)
        visibility.disconnect()
        sizes.disconnect()
        footer.removeEventListener('pointerenter', ripple)
        footer.removeEventListener('pointermove', ripple)
        footer.removeEventListener('pointerleave', leave)
        footer.removeEventListener('pointercancel', leave)
        context.clearRect(0, 0, canvas.width, canvas.height)
      }
    })
    return () => media.revert()
  }, [])

  return <canvas ref={ref} className="footer-water" aria-hidden="true" />
}
