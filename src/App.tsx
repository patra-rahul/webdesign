import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { gsap } from 'gsap'
import { categories, kit, products, url, type Item } from './catalog'
import { CartPage, CartView, Checkout, Confirmation, Detail } from './Commerce'
import { Header, Drawer, Footer, MobileMenu, SearchPanel } from './Navigation'
import { Home, Campaign, Collection, Routine, About } from './Pages'
import { Support } from './Support'
import { scrollToTop, useSmoothScroll } from './useSmoothScroll'
import {
  StoreContext,
  loadCart,
  storageKey,
  type Overlay,
  type Receipt,
} from './store'

function Page({ path, receipt }: { path: string; receipt?: Receipt }) {
  switch (path) {
    case '/':
      return <Home />
    case '/campaign':
      return <Campaign />
    case '/shop':
      return <Collection />
    case '/routine':
      return <Routine />
    case '/about':
      return <About />
    case '/cart':
      return <CartPage />
    case '/checkout':
      return <Checkout />
    case '/confirmation':
      return receipt ? <Confirmation receipt={receipt} /> : <CartPage />
  }
  const category = categories.find((c) => path === '/shop/' + c.toLowerCase())
  if (category) return <Collection category={category} />
  const product = products.find((p) => url(p) === path)
  if (product || path === url(kit)) return <Detail product={product} />
  return <Support path={path} />
}
const currentPath = () => location.pathname.replace(/\/+$/, '') || '/'
const orderPages = new Set(['/cart', '/checkout', '/confirmation'])

export default function App() {
  const [path, setPath] = useState(currentPath)
  useSmoothScroll(path)
  const [cart, setCart] = useState(loadCart)
  const [overlay, open] = useState<Overlay>(null)
  const [receipt, setReceipt] = useState<Receipt>()
  const blurLayer = useRef<HTMLDivElement>(null)
  const transition = useRef<(() => void) | null>(null)
  const compact = ['/campaign', '/checkout', '/confirmation'].includes(path)

  function cancelTransition() {
    transition.current?.()
    transition.current = null
  }

  useEffect(() => {
    const back = () => {
      cancelTransition()
      setPath(currentPath())
      open(null)
    }
    window.addEventListener('popstate', back)
    return () => {
      window.removeEventListener('popstate', back)
      cancelTransition()
    }
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(cart))
    } catch {
      /* In-memory cart still works when storage is unavailable. */
    }
  }, [cart])
  useEffect(() => {
    const heading = document.querySelector('h1')?.textContent
    document.title =
      path === '/'
        ? 'Octane — Men’s Skincare & Grooming'
        : (heading || 'Shop') + ' | Octane'
  }, [path])
  function navigate(to: string) {
    if (path !== to) history.pushState({}, '', to)
    setPath(to)
    open(null)
    scrollToTop()
    document.getElementById('main')?.focus({ preventScroll: true })
  }
  function follow(event: MouseEvent) {
    const link = (event.target as Element).closest('a')
    if (
      !link ||
      link.origin !== location.origin ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey ||
      event.button !== 0 ||
      link.target ||
      link.hash
    )
      return
    event.preventDefault()
    const to = link.pathname
    if (
      path === to ||
      overlay === 'cart' ||
      orderPages.has(path) ||
      orderPages.has(to) ||
      !window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches
    ) {
      navigate(to)
      return
    }

    // Capture the outgoing viewport before resetting scroll. Commit the new
    // route and its layout effects before the browser captures the next one.
    const swap = () => flushSync(() => navigate(to))
    if (document.startViewTransition) {
      const view = document.startViewTransition(() => {
        if (transition.current === cancel) swap()
      })
      const cancel = () => view.skipTransition()
      transition.current = cancel
      void view.finished.then(() => {
        if (transition.current === cancel) transition.current = null
      })
      return
    }

    // Without snapshots, cover the route swap completely at peak blur.
    open(null)
    const layer = blurLayer.current!
    const timeline = gsap
      .timeline({
        onComplete: () => {
          transition.current = null
        },
      })
      .fromTo(
        layer,
        { backdropFilter: 'blur(0px)', backgroundColor: 'rgba(255,255,255,0)' },
        {
          backdropFilter: 'blur(8px)',
          backgroundColor: 'white',
          duration: 0.2,
          ease: 'sine.inOut',
        },
      )
      .call(swap)
      .to(layer, {
        backdropFilter: 'blur(0px)',
        backgroundColor: 'rgba(255,255,255,0)',
        duration: 0.42,
        ease: 'sine.inOut',
        clearProps: 'backdropFilter,backgroundColor',
      })
    transition.current = () => timeline.revert()
  }
  function change(p: Item, count: number) {
    if (p.soldOut) return
    setCart((prev) => {
      const next = { ...prev }
      if (count <= 0) delete next[p.id]
      else next[p.id] = Math.min(count, 99)
      return next
    })
  }
  function add(p: Item, count = 1) {
    if (p.soldOut) return
    change(p, (cart[p.id] || 0) + count)
    open('cart')
  }
  function finish(order: Receipt) {
    setReceipt(order)
    setCart({})
    navigate('/confirmation')
  }
  return (
    <StoreContext.Provider value={{ cart, change, add, open, finish }}>
      <div
        className={path === '/campaign' ? 'ad' : ''}
        onClickCapture={cancelTransition}
        onClick={follow}
      >
        <div id="smooth-wrapper">
          <div id="smooth-content">
            <Header
              key={path}
              compact={compact}
              over={path === '/' || path === '/campaign'}
            />
            <main id="main" tabIndex={-1}>
              <Page key={path} path={path} receipt={receipt} />
            </main>
            <Footer compact={compact} />
          </div>
        </div>
        <div id="fixed-ui" />
        <div
          ref={blurLayer}
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 6,
            pointerEvents: 'none',
          }}
        />
        {overlay && (
          <Drawer
            animateMenu={overlay === 'menu'}
            title={
              { cart: 'Your cart', menu: 'Menu', search: 'Search' }[overlay]
            }
          >
            {overlay === 'cart' ? (
              <CartView drawer />
            ) : overlay === 'menu' ? (
              <MobileMenu />
            ) : (
              <SearchPanel />
            )}
          </Drawer>
        )}
      </div>
    </StoreContext.Provider>
  )
}
