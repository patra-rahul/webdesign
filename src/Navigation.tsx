import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { gsap } from 'gsap'
import {
  ChevronDown,
  Menu,
  Search,
  ShoppingBag,
  X,
  Truck,
  ArrowUpRight,
} from 'lucide-react'
import { catalog, categories, kit, photo, price, url } from './catalog'
import { useStore, summarize } from './store'
import { FooterWater } from './FooterWater'
const shopLinks = [
  ['Shop All', '/shop'],
  ...categories.map((c) => [c, '/shop/' + c.toLowerCase()]),
  ['Starter Kit', url(kit)],
]
const brandLinks = [
  ['Build a Routine', '/routine'],
  ['About', '/about'],
]
const helpLinks = [
  ['Contact', '/contact'],
  ['FAQs', '/faqs'],
  ['Shipping & Returns', '/shipping'],
]
const policies = [
  ['Privacy Policy', '/privacy'],
  ['Terms', '/terms'],
]
function Links({ items }: { items: string[][] }) {
  return items.map(([name, path]) => (
    <a href={path} key={path}>
      {name}
    </a>
  ))
}
function Logo() {
  return (
    <a href="/" className="logo">
      <img src="/octane.svg" alt="Octane home" />
    </a>
  )
}
export function Header({ compact, over }: { compact: boolean; over: boolean }) {
  const { open, cart } = useStore()
  const [expanded, setExpanded] = useState(false)
  const [scrolled, setScrolled] = useState(() => window.scrollY > 0)
  const menu = useRef<HTMLDivElement>(null)
  const count = summarize(cart).count
  useLayoutEffect(() => {
    if (!over) return
    const update = () => setScrolled(window.scrollY > 0)
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [over])
  useEffect(() => {
    function closeOutside(e: Event) {
      if (!menu.current?.contains(e.target as Node)) setExpanded(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [])
  return (
    <>
      {!compact && (
        <a className="announcement" href="/shipping">
          <Truck size={17} />
          Free shipping on orders $50+
        </a>
      )}
      <header className={over ? 'over' : ''} data-scrolled={scrolled}>
        <div className="wrap header">
          {!compact && (
            <button
              aria-label="Open menu"
              className="mobile"
              onClick={() => open('menu')}
            >
              <Menu />
            </button>
          )}
          <Logo />
          {!compact && (
            <nav>
              <div
                ref={menu}
                className="dropdown"
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setExpanded(false)
                    menu.current?.querySelector('button')?.focus()
                  }
                }}
              >
                <button
                  aria-expanded={expanded}
                  onClick={() => setExpanded(!expanded)}
                >
                  Shop <ChevronDown size={16} />
                </button>
                {expanded && (
                  <div className="pop" onClick={() => setExpanded(false)}>
                    <Links items={shopLinks} />
                  </div>
                )}
              </div>
              <Links items={brandLinks} />
            </nav>
          )}
          <div className="tools">
            {!compact && (
              <button
                aria-label="Search products"
                onClick={() => open('search')}
              >
                <Search />
              </button>
            )}
            <button
              aria-label={'Open cart, ' + count + ' items'}
              onClick={() => open('cart')}
            >
              <ShoppingBag />
              <span>{count}</span>
            </button>
          </div>
        </div>
      </header>
    </>
  )
}
export function Drawer({
  animateMenu,
  title,
  children,
}: {
  animateMenu: boolean
  title: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const slide = useRef<gsap.core.Tween | null>(null)
  const { open } = useStore()
  useLayoutEffect(() => {
    const el = ref.current!
    el.showModal()
    if (
      animateMenu &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      slide.current = gsap.fromTo(
        el,
        { xPercent: 100 },
        {
          xPercent: 0,
          duration: 0.35,
          ease: 'power2.inOut',
          onReverseComplete: () => open(null),
        },
      )
    }
    return () => {
      slide.current?.revert()
      slide.current = null
      el.close()
    }
  }, [animateMenu, open])

  function closeDrawer() {
    const tween = slide.current
    if (!tween || tween.progress() === 0) open(null)
    else if (!tween.reversed()) tween.reverse()
  }
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        closeDrawer()
      }}
      onClick={(e) => {
        if (e.target === ref.current) closeDrawer()
      }}
    >
      <div className="drawer">
        <div className="row">
          <h2>{title}</h2>
          <button onClick={closeDrawer} aria-label="Close">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function MobileMenu() {
  return (
    <div className="menu">
      <Links items={[...shopLinks, ...brandLinks, ...helpLinks]} />
    </div>
  )
}
export function SearchPanel() {
  const [query, setQuery] = useState('')
  const matches = catalog.filter((p) =>
    [p.name, p.benefit, 'category' in p ? p.category + ' ' + p.key : 'kit']
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  )
  return (
    <>
      <input
        type="search"
        aria-label="Search the range"
        placeholder="Search for a product or ingredient"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {matches.length ? (
        matches.map((p) => (
          <a key={p.id} className="result" href={url(p)}>
            <img src={photo(p)} alt="" />
            {p.name}
            <small>{p.soldOut ? 'Sold out' : price(p.price)}</small>
          </a>
        ))
      ) : (
        <p>
          No matches. Try “face” or <a href="/shop">shop all products</a>.
        </p>
      )}
    </>
  )
}
export function Footer({ compact }: { compact: boolean }) {
  return (
    <footer>
      <FooterWater />
      <div className="wrap">
        <div className="footer-links">
          <div>
            <Logo />
            <a href="mailto:hello@octane.example">hello@octane.example</a>
          </div>
          {!compact && (
            <>
              <div>
                <b>Shop</b>
                <Links items={shopLinks} />
              </div>
              <div>
                <b>Octane</b>
                <Links items={brandLinks} />
                <a
                  href="https://www.instagram.com/octane/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Instagram <ArrowUpRight size={15} />
                </a>
              </div>
            </>
          )}
          <div>
            <b>Support</b>
            <Links items={helpLinks} />
          </div>
          <div>
            <b>Policies</b>
            <Links items={policies} />
          </div>
        </div>
        <small>
          © 2026 Octane · Store preview. Product details and prices are
          illustrative.
        </small>
      </div>
    </footer>
  )
}
