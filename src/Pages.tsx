import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, ArrowRight, Sun, Moon } from 'lucide-react'
import {
  essentials,
  questions,
  categories,
  kit,
  steps,
  intros,
  products,
  kitQuestions,
  url,
  price,
  photo,
  type Product,
} from './catalog'
import {
  ButtonLink,
  Card,
  Faq,
  KitButton,
  KitFeature,
  RoutineSteps,
  Signup,
} from './Shared'

function Hero({ campaign = false }) {
  const sentinel = useRef<HTMLDivElement>(null)
  const [sticky, setSticky] = useState(false)
  useEffect(() => {
    if (!campaign) return
    const marker = sentinel.current!
    const update = () => setSticky(marker.getBoundingClientRect().bottom < 0)
    if (window.IntersectionObserver) {
      const observer = new IntersectionObserver(update)
      observer.observe(marker)
      return () => observer.disconnect()
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [campaign])
  return (
    <section className={'hero' + (campaign ? ' campaign' : '')}>
      <picture>
        <source media="(max-width: 760px)" srcSet="/images/mobile.webp" />
        <img
          fetchPriority="high"
          src="/images/splash.webp"
          alt="Octane Face Wash, Face Cream and SPF 50 Sunscreen in a splash of water"
        />
      </picture>
      <div className="hero-copy">
        {campaign ? (
          <>
            <h1>
              Three steps. <br />
              One kit.
            </h1>
            <p>
              Your first morning routine in one box. Cleanse, moisturize and
              protect with three full-size products.
            </p>
            <div className="actions" ref={sentinel}>
              <KitButton />
              <strong>{price(kit.price)}</strong>
            </div>
            {sticky &&
              createPortal(
                <div className="sticky">
                  <strong>{price(kit.price)}</strong>
                  <KitButton />
                </div>,
                document.getElementById('fixed-ui')!,
              )}
          </>
        ) : (
          <>
            <h1>
              For the men <br />
              <span>By men</span>
            </h1>
            <p>
              Fuel your face. The Octane Starter Kit gives you three daily
              essentials in the order you’ll use them. Wash up, moisturize, and
              finish with sunscreen.
            </p>
            <div className="actions">
              <ButtonLink variant="white" href={url(kit)}>
                Shop the Starter Kit
              </ButtonLink>
              <a className="btn glass" href="/shop">
                Shop All Products
              </a>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
function Featured() {
  const [latest, setLatest] = useState(false)
  return (
    <section className="wrap section featured">
      <div className="row heading">
        <h2>{latest ? 'New Arrivals' : 'Featured Products'}</h2>
        <div className="tabs">
          <a href="/shop">
            Shop All Products <ArrowUpRight size={17} />
          </a>
          <button aria-pressed={latest} onClick={() => setLatest(!latest)}>
            {latest ? 'Featured Products' : 'New Arrivals'}
          </button>
        </div>
      </div>
      <div className="grid">
        {(latest ? [products[3], products[4], products[6]] : essentials).map(
          (p) => (
            <Card key={p.id} p={p} />
          ),
        )}
      </div>
    </section>
  )
}
export function Home() {
  return (
    <>
      <Hero />
      <Featured />
      <section className="wrap section">
        <h2>Shop by category</h2>
        <div className="grid categories">
          {categories.map((name, i) => (
            <a key={name} href={'/shop/' + name.toLowerCase()}>
              <img
                loading="lazy"
                alt=""
                src={'/images/category-' + i + '.webp'}
              />
              <span>
                {name}
                <ArrowUpRight />
              </span>
            </a>
          ))}
        </div>
      </section>
      <section className="wrap section">
        <div className="row heading">
          <h2>Three daily steps</h2>
          <a className="link" href="/routine">
            Build a Routine <ArrowRight />
          </a>
        </div>
        <RoutineSteps />
      </section>
      <KitFeature />
      <section className="wrap section why">
        <h2>Why Octane?</h2>
        <div>
          <p>
            Getting ready should be simple. We give every product one clear job
            and show you where it fits, from your first wash to your last layer
            of SPF.
          </p>
          <a className="link" href="/about">
            About Octane <ArrowRight />
          </a>
        </div>
      </section>
      <Faq items={questions} title="Shopping FAQs" animated />
      <Signup />
    </>
  )
}
export function Campaign() {
  return (
    <>
      <Hero campaign />
      <section className="wrap section">
        <h2>Inside the Starter Kit</h2>
        <p className="lead">
          If you’re putting together your first routine, these three essentials
          cover the morning.
        </p>
        <div className="grid">
          {essentials.map((p, i) => (
            <article key={p.id}>
              <div className="pack">
                <img src={photo(p)} alt={p.name} />
                <span className="tag">
                  0{i + 1} / {steps[i]}
                </span>
              </div>
              <h3>
                {p.name} · {p.size}
              </h3>
              <p>{p.benefit}</p>
              <p>{p.key}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="wrap section">
        <h2>Your morning routine</h2>
        <RoutineSteps links={false} />
      </section>
      <Faq items={kitQuestions} title="Kit FAQs" />
      <KitFeature campaign />
    </>
  )
}

export function Collection({ category }: { category?: string }) {
  const items = category
    ? products.filter((p) => p.category === category)
    : [...products, kit]
  return (
    <div className="wrap section">
      <h1>{category || 'Shop All'}</h1>
      <p className="lead">
        {category
          ? intros[categories.findIndex((c) => c === category)]
          : 'Everyday essentials for face, body and hair.'}
      </p>
      <nav className="tabs collections">
        {['Shop All', ...categories].map((c, i) => (
          <a
            key={c}
            aria-current={c === (category || 'Shop All') ? 'page' : undefined}
            href={i ? '/shop/' + c.toLowerCase() : '/shop'}
          >
            {c}
          </a>
        ))}
      </nav>
      <div className="grid">
        {items.map((p) => (
          <Card key={p.id} p={p} />
        ))}
      </div>
      <div className="row banner">
        <h2>Need a starting point?</h2>
        <ButtonLink href="/routine">Build a Routine</ButtonLink>
      </div>
    </div>
  )
}

export function Routine() {
  return (
    <>
      <div className="wrap section">
        <h1>Build a Routine</h1>
        <p className="lead">
          Start with three steps in the morning. Keep two at night.
        </p>
        <h2>
          <Sun /> Morning
        </h2>
        <RoutineSteps />
        <h2>
          <Moon /> Evening
        </h2>
        <RoutineSteps evening />
        <p>
          Want extra hydration? Add <a href={url(products[3])}>Face Serum</a>{' '}
          between your wash and cream.
        </p>
      </div>
      <KitFeature />
      <Faq
        title="Routine FAQs"
        items={[
          [
            'What goes on first?',
            'Wash first, then apply your face cream. Finish with sunscreen in the morning.',
          ],
          [
            'How often do I follow the routine?',
            'Start each morning with all three steps and repeat the first two at night. Follow the sunscreen label for reapplication.',
          ],
          kitQuestions[2],
        ]}
      />
    </>
  )
}

export function About() {
  return (
    <>
      <section className="split about">
        <img alt="Applying Octane face cream" src="/images/category-0.webp" />
        <div>
          <h1>About Octane</h1>
          <p>
            We make men’s skincare for the few minutes between the shower and
            the rest of your day.
          </p>
          <p>
            Our range starts with a short face routine and covers the rest of
            your shower shelf, too.
          </p>
          <ButtonLink href="/shop" variant="white">
            Shop All Products
          </ButtonLink>
        </div>
      </section>
      <section className="wrap section why">
        <h2>Our standards</h2>
        <p>
          Every product has a purpose. We explain what each ingredient does, how
          much to use and when to use it. Check each product page for the full
          ingredient list and directions.
        </p>
      </section>
    </>
  )
}

export function Gallery({ product }: { product?: Product }) {
  const [active, setActive] = useState(0)
  const gallery = product
    ? [
        [photo(product), product.name + ' packaging'],
        [
          '/images/texture-' + product.texture + '.webp',
          product.name + ' texture',
        ],
        ...(product.texture === 3 || product.id === 'face-cream'
          ? [
              [
                '/images/category-' +
                  categories.indexOf(product.category) +
                  '.webp',
                'Application',
              ],
            ]
          : []),
      ]
    : [
        ['/images/kit.webp', 'Starter Kit'],
        [photo(kit), 'The full set'],
        ...essentials.map((p) => [photo(p), p.name]),
      ]
  return (
    <div className="gallery">
      <img
        className="primary"
        src={gallery[active][0]}
        alt={gallery[active][1]}
      />
      <div>
        {gallery.map(([src, label], i) => (
          <button
            key={src}
            onClick={() => setActive(i)}
            aria-pressed={active === i}
            aria-label={'Show ' + label}
          >
            <img src={src} alt="" />
          </button>
        ))}
      </div>
    </div>
  )
}
