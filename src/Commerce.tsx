import { useState, type FormEvent } from 'react'
import { Check, Plus, ShoppingBag, ArrowRight, Truck } from 'lucide-react'
import {
  essentials,
  kit,
  kitQuestions,
  deliveryQuestions,
  url,
  price,
  photo,
  products,
  individualTotal,
  shippingText,
  type Product,
} from './catalog'
import { ButtonLink, Card, Faq, Quantity, RoutineSteps } from './Shared'
import { Gallery } from './Pages'
import { summarize, useStore, type Receipt } from './store'

export function Detail({ product }: { product?: Product }) {
  const p = product ?? kit
  const [qty, setQty] = useState(1)
  const { add } = useStore()
  const related =
    product?.category === 'Face'
      ? essentials.filter((item) => item !== product).slice(0, 2)
      : [products[4], products[6], products[5]]
          .filter((item) => item !== product)
          .slice(0, 2)
  return (
    <>
      <div className="wrap">
        <nav className="crumbs">
          <a href="/shop">Shop All</a> /{' '}
          {product && (
            <>
              <a href={'/shop/' + product.category.toLowerCase()}>
                {product.category}
              </a>{' '}
              /{' '}
            </>
          )}
          {p.name}
        </nav>
        <div className="columns product">
          <Gallery product={product} />
          <div>
            <h1>{p.name}</h1>
            <p className="lead">{p.benefit}</p>
            <p className="price">
              {price(p.price)}{' '}
              {!product && (
                <>
                  <del>{price(individualTotal)}</del>{' '}
                  <small>Save {price(individualTotal - kit.price)}</small>
                </>
              )}
            </p>
            <p>
              {p.size} · {p.soldOut ? 'Sold out' : 'In stock'}
            </p>
            <div className="purchase">
              {!p.soldOut && (
                <Quantity name={p.name} value={qty} onChange={setQty} />
              )}
              <button
                className="btn"
                disabled={p.soldOut}
                onClick={() => add(p, qty)}
              >
                {p.soldOut ? (
                  'Sold out'
                ) : (
                  <>
                    Add to Cart <ShoppingBag size={19} />
                  </>
                )}
              </button>
            </div>
            <div className="shipping">
              <Truck size={20} />
              {p.price * qty >= 50
                ? 'Free standard shipping'
                : 'Free standard shipping on orders $50+'}
            </div>
            {product ? (
              <>
                <details open>
                  <summary>
                    Benefits & suitability <Plus />
                  </summary>
                  <p>{product.forWhom}</p>
                </details>
                <details>
                  <summary>
                    How to use <Plus />
                  </summary>
                  <p>{product.use}</p>
                </details>
                <details>
                  <summary>
                    Ingredients <Plus />
                  </summary>
                  <p>{product.key}</p>
                  <p>
                    <b>Illustrative ingredient list</b>
                    <br />
                    {product.ingredients}
                  </p>
                  <small>
                    Preview formula. Refer to the final package before use.
                  </small>
                </details>
              </>
            ) : (
              <details open>
                <summary>
                  What’s included <Plus />
                </summary>
                {essentials.map((item) => (
                  <a className="result" key={item.id} href={url(item)}>
                    <img alt="" src={photo(item)} />
                    {item.name}
                    <small>{item.size}</small>
                  </a>
                ))}
              </details>
            )}
            <details>
              <summary>
                Shipping & returns <Plus />
              </summary>
              <p>{shippingText}</p>
              <a href="/shipping">Read the full policy</a>
            </details>
          </div>
        </div>
        <section className="section">
          <h2>
            {product ? 'Complete the routine' : 'Three steps, every morning'}
          </h2>
          {product ? (
            <div className="grid">
              {related.map((item) => (
                <Card key={item.id} p={item} />
              ))}
            </div>
          ) : (
            <RoutineSteps />
          )}
        </section>
      </div>
      <Faq
        title={product ? 'Product FAQs' : 'Kit FAQs'}
        items={product ? [product.faq, ...deliveryQuestions] : kitQuestions}
      />
    </>
  )
}

function Lines({ review = false }) {
  const { cart, change } = useStore()
  return (
    <div className="lines">
      {summarize(cart).items.map((p) => (
        <div className="line" key={p.id}>
          <img src={photo(p)} alt="" />
          <div>
            <a href={url(p)}>{p.name}</a>
            <small>
              {p.size} · {price(p.price)} each
            </small>
            {review ? (
              <small>Qty {cart[p.id]}</small>
            ) : (
              <div className="controls">
                <Quantity
                  value={cart[p.id]}
                  name={p.name}
                  onChange={(qty) => change(p, qty)}
                />
                <button onClick={() => change(p, 0)}>Remove</button>
              </div>
            )}
          </div>
          <b>{price(cart[p.id] * p.price)}</b>
        </div>
      ))}
    </div>
  )
}
function Summary({ express = false, review = false }) {
  const { cart } = useStore()
  const { subtotal, shipping, total, savings } = summarize(cart, express)
  return (
    <div className="summary">
      {savings > 0 && (
        <>
          <div className="row">
            Individual prices <span>{price(subtotal + savings)}</span>
          </div>
          <div className="row">
            Kit savings <span>−{price(savings)}</span>
          </div>
        </>
      )}
      <div className="row">
        Subtotal <span>{price(subtotal)}</span>
      </div>
      <div className="row">
        {express ? 'Express' : 'Standard'} delivery{' '}
        <span>{shipping ? price(shipping) : 'Free'}</span>
      </div>
      <div className="row total">
        {review ? 'Total' : 'Estimated total'} <strong>{price(total)}</strong>
      </div>
      <small>
        Taxes included. {review ? '' : 'Choose delivery at checkout. '}
        <a href="/shipping">Shipping & returns</a>
      </small>
    </div>
  )
}
export function CartView({ drawer = false }) {
  const { cart } = useStore()
  if (!summarize(cart).count)
    return (
      <div className="empty">
        <ShoppingBag size={44} />
        <h2>Your cart is empty</h2>
        <ButtonLink href="/shop">Shop All Products</ButtonLink>
        <a href={url(kit)}>Shop the Starter Kit</a>
      </div>
    )
  return (
    <div className={drawer ? 'mini' : 'columns'}>
      <Lines />
      <div className="review">
        <h3>Order summary</h3>
        <Summary />
        <ButtonLink href="/checkout">Checkout</ButtonLink>
        {drawer && <a href="/cart">View full cart</a>}
      </div>
    </div>
  )
}
export function CartPage() {
  return (
    <div className="wrap section">
      <h1>Your cart</h1>
      <CartView />
    </div>
  )
}
export function Checkout() {
  const { cart, finish } = useStore()
  const [express, setExpress] = useState(false)
  const { total, count, shipping } = summarize(cart, express)
  if (!count) return <CartView />
  function order(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    finish({
      email: String(data.get('email')),
      number: 'OCT-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
      total,
      shipping: express
        ? 'Express · 1–2 business days'
        : 'Standard · 3–5 business days',
      payment: String(data.get('payment')),
    })
  }
  return (
    <div className="wrap section">
      <h1>Guest checkout</h1>
      <p className="lead">
        Demo checkout. Use sample details. No payment or order will be
        submitted.
      </p>
      <form className="columns checkout" onSubmit={order}>
        <div className="fields">
          <h3>Contact & delivery</h3>
          <label>
            Email
            <input name="email" autoComplete="email" type="email" required />
          </label>
          <label>
            Full name
            <input name="name" autoComplete="name" required pattern=".*\S.*" />
          </label>
          <label>
            Street address
            <input
              name="street"
              autoComplete="street-address"
              required
              pattern=".*\S.*"
            />
          </label>
          <label>
            City
            <input
              name="city"
              required
              autoComplete="address-level2"
              pattern=".*\S.*"
            />
          </label>
          <div className="row">
            <label>
              State
              <input
                name="state"
                autoComplete="address-level1"
                required
                pattern=".*\S.*"
              />
            </label>
            <label>
              ZIP code
              <input
                name="zip"
                autoComplete="postal-code"
                inputMode="numeric"
                pattern="[0-9]{5}"
                title="Enter a five-digit ZIP code"
                required
              />
            </label>
          </div>
          <small>Contiguous United States only</small>
          <fieldset>
            <legend>Delivery method</legend>
            <label>
              <input
                type="radio"
                name="method"
                checked={!express}
                onChange={() => setExpress(false)}
              />
              Standard · 3–5 days · {summarize(cart).shipping ? '$5' : 'Free'}
            </label>
            <label>
              <input
                type="radio"
                name="method"
                checked={express}
                onChange={() => setExpress(true)}
              />
              Express · 1–2 days · $12
            </label>
          </fieldset>
          <fieldset>
            <legend>Payment</legend>
            <label>
              <input
                type="radio"
                name="payment"
                defaultChecked
                value="Demo card"
              />
              Demo card ending in 4242
            </label>
            <label>
              <input type="radio" name="payment" value="Pay on delivery" />
              Pay on delivery
            </label>
          </fieldset>
        </div>
        <div className="review">
          <div className="row">
            <h3>Review order</h3>
            <a href="/cart">Edit cart</a>
          </div>
          <Lines review />
          <Summary review express={express} />
          <button type="submit" className="btn">
            Place demo order · {price(total)} <ArrowRight size={18} />
          </button>
          <small>
            {shipping
              ? 'Delivery included in total.'
              : 'Free standard delivery.'}{' '}
            See our <a href="/terms">terms</a>.
          </small>
        </div>
      </form>
    </div>
  )
}
export function Confirmation({ receipt }: { receipt: Receipt }) {
  return (
    <div className="wrap section narrow">
      <Check size={52} />
      <h1>Order confirmed</h1>
      <h3>
        {receipt.number} · {price(receipt.total)}
      </h3>
      <p>
        {receipt.payment}
        <br />
        {receipt.shipping}
      </p>
      <p>
        Confirmation and tracking updates would go to{' '}
        <strong>{receipt.email}</strong>.
      </p>
      <p>
        This was a demo. No payment was taken, email sent or shipment scheduled.
      </p>
      <div className="actions">
        <ButtonLink href="/shop">Continue shopping</ButtonLink>
        <a href="/contact">Contact support</a>
      </div>
    </div>
  )
}
