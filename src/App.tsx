import { useEffect, useState, type MouseEvent } from 'react'
import { categories, kit, products, url, type Item } from './catalog'
import { CartPage, CartView, Checkout, Confirmation, Detail } from './Commerce'
import { Header, Drawer, Footer, MobileMenu, SearchPanel } from './Navigation'
import { Home, Campaign, Collection, Routine, About } from './Pages'
import { Support } from './Support'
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
export default function App() {
  const [path, setPath] = useState(currentPath)
  const [cart, setCart] = useState(loadCart)
  const [overlay, open] = useState<Overlay>(null)
  const [receipt, setReceipt] = useState<Receipt>()
  const compact = ['/campaign', '/checkout', '/confirmation'].includes(path)
  useEffect(() => {
    const back = () => {
      setPath(currentPath())
      open(null)
    }
    window.addEventListener('popstate', back)
    return () => window.removeEventListener('popstate', back)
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
    window.scrollTo(0, 0)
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
    navigate(link.pathname)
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
      <div className={path === '/campaign' ? 'ad' : ''} onClick={follow}>
        <Header
          key={path}
          compact={compact}
          over={path === '/' || path === '/campaign'}
        />
        <main id="main" tabIndex={-1}>
          <Page key={path} path={path} receipt={receipt} />
        </main>
        <Footer compact={compact} />
        {overlay && (
          <Drawer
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
