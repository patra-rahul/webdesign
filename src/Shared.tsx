import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { gsap } from 'gsap'
import {
  ArrowRight,
  Plus,
  Minus,
  ShoppingBag,
  ArrowUpRight,
} from 'lucide-react'
import {
  kit,
  photo,
  price,
  url,
  type Item,
  type Question,
  essentials,
  individualTotal,
  steps,
} from './catalog'
import { useStore } from './store'

export function ButtonLink({
  href,
  children,
  variant = '',
}: {
  href: string
  children: ReactNode
  variant?: string
}) {
  return (
    <a className={'btn ' + variant} href={href}>
      {children}
      <ArrowRight size={19} />
    </a>
  )
}

function FaqItem({
  item: [question, answer],
  animated,
}: {
  item: Question
  animated: boolean
}) {
  const motion = useRef<gsap.core.Timeline | null>(null)
  useEffect(
    () => () => {
      motion.current?.kill()
    },
    [],
  )

  function toggle(event: MouseEvent<HTMLElement>) {
    const details = event.currentTarget.closest('details')!
    const active = motion.current
    if (
      !active &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    )
      return

    event.preventDefault()
    const content = details.querySelector('p')!
    function finish(open: boolean) {
      details.open = open
      gsap.set(details, { clearProps: 'paddingBottom' })
      gsap.set(content, { clearProps: 'height,overflow,opacity' })
      motion.current = null
    }

    if (active) {
      // A second click before the first frame has no distance to reverse.
      const opening = active.reversed()
      if (active.progress() === (opening ? 1 : 0)) {
        active.kill()
        finish(opening)
      } else {
        active.reversed(!opening)
      }
      return
    }

    // Keep the answer rendered until the closing animation finishes.
    const expanding = !details.open
    details.open = true
    gsap.set(content, { overflow: 'hidden' })
    const timeline = gsap.timeline({
      defaults: { duration: 0.35, ease: 'power2.inOut' },
      onComplete: () => finish(true),
      onReverseComplete: () => finish(false),
    })
    motion.current = timeline
    timeline
      .from(details, { paddingBottom: 0 }, 0)
      .from(content, { height: 0, opacity: 0 }, 0)
    if (!expanding) timeline.progress(1, true).reverse()
  }

  return (
    <details>
      <summary onClick={animated ? toggle : undefined}>
        {question}
        <Plus />
      </summary>
      <p>{answer}</p>
    </details>
  )
}

export function Faq({
  items,
  title = 'FAQs',
  animated = false,
}: {
  items: Question[]
  title?: string
  animated?: boolean
}) {
  return (
    <section className="wrap section faq">
      <h2>{title}</h2>
      <div>
        {items.map((item) => (
          <FaqItem key={item[0]} item={item} animated={animated} />
        ))}
      </div>
    </section>
  )
}

export function Quantity({
  value,
  onChange,
  name,
}: {
  value: number
  onChange: (qty: number) => void
  name: string
}) {
  return (
    <div className="quantity">
      <button
        type="button"
        aria-label={'Decrease ' + name}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={16} />
      </button>
      <output>{value}</output>
      <button
        type="button"
        disabled={value >= 99}
        aria-label={'Increase ' + name}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={16} />
      </button>
    </div>
  )
}

export function Card({ p }: { p: Item }) {
  const { add } = useStore()
  return (
    <article className="card">
      <a className="pack" href={url(p)} tabIndex={-1} aria-hidden>
        <img loading="lazy" src={photo(p)} alt="" />
        {p.soldOut && <span className="tag">Sold out</span>}
      </a>
      <div className="card-info">
        <div>
          <h3>
            <a href={url(p)}>{p.name}</a>
          </h3>
          <p>{p.benefit}</p>
          <b>{price(p.price)}</b> <small>· {p.size}</small>
        </div>
        {p.soldOut ? (
          <a className="round" href={url(p)} aria-label={'View ' + p.name}>
            <ArrowUpRight />
          </a>
        ) : (
          <button
            className="round"
            onClick={() => add(p)}
            aria-label={'Add ' + p.name + ' to cart'}
          >
            <ShoppingBag />
          </button>
        )}
      </div>
    </article>
  )
}

export function KitButton() {
  const { add } = useStore()
  return (
    <button className="btn white" onClick={() => add(kit)}>
      Get the Starter Kit <ArrowRight size={20} />
    </button>
  )
}
export function KitFeature({ campaign = false }) {
  return (
    <section className="split kit">
      <img
        loading="lazy"
        src="/images/hero.webp"
        alt="The three Octane essentials in water"
      />
      <div>
        <h2>The Starter Kit</h2>
        <p>
          New to face care? Start here. Get a full-size Face Wash, Face Cream
          and Sunscreen in one kit.
        </p>
        <p className="price">
          {price(kit.price)} <del>{price(individualTotal)}</del>
        </p>
        {campaign ? (
          <KitButton />
        ) : (
          <ButtonLink href={url(kit)} variant="white">
            Shop the Starter Kit
          </ButtonLink>
        )}
      </div>
    </section>
  )
}
export function RoutineSteps({
  evening = false,
  links = true,
}: {
  evening?: boolean
  links?: boolean
}) {
  return (
    <div className="grid steps">
      {essentials.slice(0, evening ? 2 : 3).map((p, i) => (
        <article key={p.id}>
          <div className="step">
            <img loading="lazy" src={photo(p)} alt="" />
            <span>0{i + 1}</span>
          </div>
          <h3>{steps[i]}</h3>
          {links ? (
            <a className="link" href={url(p)}>
              {p.name} <ArrowUpRight size={18} />
            </a>
          ) : (
            <b>
              {p.name} · {p.size}
            </b>
          )}
          <p>{p.use}</p>
        </article>
      ))}
    </div>
  )
}

export function Signup() {
  const [saved, setSaved] = useState(false)
  return (
    <section className="signup">
      <div className="wrap row">
        <div>
          <h2>Get first access</h2>
          <p>New products and early access, straight to your inbox.</p>
        </div>
        {saved ? (
          <p role="status">
            Thanks for signing up. This preview won’t send email.
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              setSaved(true)
            }}
          >
            <div>
              <input
                name="email"
                aria-label="Email address"
                required
                placeholder="Email address"
                type="email"
              />
              <button aria-label="Sign up">
                <ArrowRight />
              </button>
            </div>
            <small>
              By signing up, you agree to Octane emails. Unsubscribe anytime.
            </small>
          </form>
        )}
      </div>
    </section>
  )
}
