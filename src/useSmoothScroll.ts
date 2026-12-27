import { useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'

// Let touch devices handle momentum and browser toolbar resizing natively.
const smoothDesktop =
  '(min-width: 761px) and (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)'

export function useSmoothScroll(path: string) {
  useLayoutEffect(() => {
    if (!window.matchMedia) return
    gsap.registerPlugin(ScrollTrigger, ScrollSmoother)
    const media = gsap.matchMedia()
    media.add(smoothDesktop, () => {
      ScrollSmoother.create({
        wrapper: '#smooth-wrapper',
        content: '#smooth-content',
        smooth: 0.7,
        onFocusIn: (_, event) => !(event.target as Element).closest('dialog'),
      })
    })
    return () => media.revert()
  }, [])

  useLayoutEffect(() => {
    if (!window.matchMedia) return
    ScrollSmoother.get()?.refresh()
    const header = document.querySelector('header')!
    const panel = document.querySelector<HTMLElement>(
      '#main .columns > :is(.gallery, .review)',
    )
    const media = gsap.matchMedia()
    media.add(smoothDesktop, () => {
      // The transformed desktop scroller needs to compensate for sticky elements.
      const syncHeader = (trigger: ScrollTrigger) => {
        const y = Math.max(0, trigger.scroll() - header.offsetTop)
        header.style.translate = '0 ' + y + 'px'
      }
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: syncHeader,
        onRefresh: syncHeader,
      })
      return () => header.style.removeProperty('translate')
    })
    if (panel)
      media.add(smoothDesktop, () => {
        const columns = panel.parentElement!
        const travel = () => {
          const padding =
            parseFloat(getComputedStyle(columns).paddingBottom) || 0
          return Math.max(
            0,
            columns.clientHeight - padding - panel.offsetHeight,
          )
        }
        gsap.to(panel, {
          y: travel,
          ease: 'none',
          scrollTrigger: {
            trigger: columns,
            start: () => 'top ' + (header.offsetHeight + 24) + 'px',
            end: () => '+=' + travel(),
            invalidateOnRefresh: true,
            scrub: true,
          },
        })
      })
    return () => media.revert()
  }, [path])
}

export function scrollToTop() {
  const smoother = ScrollSmoother.get()
  if (smoother) smoother.scrollTop(0)
  else window.scrollTo(0, 0)
}
