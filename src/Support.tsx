import { useState } from 'react'
import { questions, shippingText } from './catalog'
import { ButtonLink, Faq } from './Shared'
const pages = {
  shipping: {
    title: 'Shipping & Returns',
    sections: [
      [
        'Delivery options',
        shippingText +
          ' Express delivery takes 1–2 business days and costs $12.',
      ],
      [
        'Starting a return',
        'Contact us with your order number and the products you’d like to return. Wait for return instructions before shipping them. Only sealed and unused items qualify. For a damaged or incorrect item, include a photo in your email.',
      ],
      [
        'Refunds',
        'After inspection, allow 5–7 business days for a refund to the original payment method.',
      ],
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    sections: [
      [
        'Your cart',
        'The preview stores product IDs and quantities in your browser so your cart survives a refresh. Remove products or clear site data to reset it.',
      ],
      [
        'Forms and checkout',
        'Checkout and signup are simulations. Contact details stay in page memory and are discarded on refresh. Opening an email draft passes the message to your chosen email app.',
      ],
      ['Questions', 'Use the contact page for questions about this preview.'],
    ],
  },
  terms: {
    title: 'Terms',
    sections: [
      [
        'Preview store',
        'This demonstration shows how the Octane store would work. Prices are in US dollars. Orders have no monetary value and will never ship.',
      ],
      [
        'Products',
        'Packaging, product names, formulas, directions and availability are examples awaiting approval. Consult the final label before use.',
      ],
      [
        'Delivery and returns',
        'Delivery and refund estimates illustrate the shopping flow. The final policy will be available before launch.',
      ],
    ],
  },
}
function Contact() {
  const [draft, setDraft] = useState('')
  return (
    <div className="wrap section narrow">
      <h1>Contact us</h1>
      <p>
        Questions about the range or an order? Our target reply time is two
        business days.
      </p>
      <form
        className="fields"
        onSubmit={(e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          setDraft(
            'mailto:hello@octane.example?subject=' +
              encodeURIComponent('Octane support ' + data.get('order')) +
              '&body=' +
              encodeURIComponent(
                data.get('message') + '\nReply to ' + data.get('email'),
              ),
          )
        }}
        onChange={() => setDraft('')}
      >
        <label>
          Your email
          <input name="email" type="email" required />
        </label>
        <label>
          Order number (optional)
          <input name="order" />
        </label>
        <label>
          Message
          <textarea name="message" required rows={5} />
        </label>
        <button className="btn">Prepare email</button>
        {draft && (
          <p role="status">
            <a href={draft}>Open draft in email app</a>. Preview only. The
            support address is a placeholder.
          </p>
        )}
      </form>
    </div>
  )
}
export function Support({ path }: { path: string }) {
  if (path === '/contact') return <Contact />
  if (path === '/faqs')
    return (
      <>
        <div className="wrap section">
          <h1>FAQs</h1>
        </div>
        <Faq title="Shopping help" items={questions} animated />
      </>
    )
  const key = path.slice(1)
  if (!Object.hasOwn(pages, key))
    return (
      <div className="wrap section narrow">
        <h1>404</h1>
        <p>We couldn’t find that page.</p>
        <div className="actions">
          <ButtonLink href="/">Home</ButtonLink>
          <a href="/shop">Shop All</a>
        </div>
      </div>
    )
  const page = pages[key as keyof typeof pages]
  return (
    <article className="wrap section narrow">
      <h1>{page.title}</h1>
      <small>Draft for storefront preview</small>
      {page.sections.map(([title, copy]) => (
        <section key={title}>
          <h3>{title}</h3>
          <p>{copy}</p>
        </section>
      ))}
      <a href="/contact">Contact us</a>
    </article>
  )
}
