// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  cleanup,
  render,
  screen,
  within,
  fireEvent,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../src/App'
import { catalog, url } from '../src/catalog'
import { loadCart, storageKey, summarize } from '../src/store'

beforeEach(() => {
  history.replaceState({}, '', '/')
  localStorage.clear()
  window.scrollTo = vi.fn()
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
})
afterEach(cleanup)

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const drawer = () => within(screen.getByRole('dialog'))
describe('Shopping paths', () => {
  it('goes from the ad to a kit order with express delivery, then clears cart', async () => {
    history.replaceState({}, '', '/campaign')
    const user = userEvent.setup()
    render(<App />)
    await user.click(
      screen.getAllByRole('button', { name: 'Get the Starter Kit' })[0],
    )
    expect(drawer().getByText('Kit savings')).toBeTruthy()
    await user.click(drawer().getByText('Checkout'))
    expect(location.pathname).toBe('/checkout')
    await user.click(button(/Place demo order/))
    expect(location.pathname).toBe('/checkout')
    await user.click(screen.getByLabelText(/Express/))
    expect(button(/Place demo order/).textContent).toContain('$71.00')
    for (const [name, value] of Object.entries({
      Email: 'tester@example.com',
      'Full name': 'Test Shopper',
      'Street address': '100 Example St',
      City: 'Portland',
      State: 'OR',
      'ZIP code': '97201',
    }))
      await user.type(screen.getByLabelText(name), value)
    await user.click(button(/Place demo order/))
    expect(location.pathname).toBe('/confirmation')
    expect(screen.getByText('tester@example.com')).toBeTruthy()
    expect(screen.getByText(/OCT-.*71.00/)).toBeTruthy()
    expect(loadCart()).toEqual({})
  })
  it('navigates from the home menu to a face product, persists quantities and empties the cart', async () => {
    const user = userEvent.setup()
    const view = render(<App />)
    await user.click(button('Shop'))
    await user.click(within(screen.getByRole('navigation')).getByText('Face'))
    expect(location.pathname).toBe('/shop/face')
    await user.click(screen.getByText('Face Wash'))
    await user.click(button('Show Face Wash texture'))
    expect(
      screen.getByAltText('Face Wash texture').getAttribute('src'),
    ).toMatch(/texture/)
    await user.click(button('Increase Face Wash'))
    await user.click(button('Add to Cart'))
    expect(drawer().getByText('$37.00')).toBeTruthy()
    await user.click(drawer().getByText('View full cart'))
    view.unmount()
    render(<App />)
    expect(screen.getByText('$37.00')).toBeTruthy()
    await user.click(button('Increase Face Wash'))
    await user.click(button('Increase Face Wash'))
    expect(screen.getByText('Free')).toBeTruthy()
    await user.click(button('Remove'))
    expect(screen.getByText('Your cart is empty')).toBeTruthy()
  })
  it('keeps sold-out item details available without a purchase action', async () => {
    history.replaceState({}, '', '/shop/body')
    render(<App />)
    fireEvent.click(screen.getByText('Soap Bar'))
    expect((button('Sold out') as HTMLButtonElement).disabled).toBe(true)
    expect(screen.getByText('Ingredients')).toBeTruthy()
  })
  it.each(catalog)('renders $name directly', (p) => {
    history.replaceState({}, '', url(p))
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(p.name)
  })
  it('switches between featured and new products and searches the catalog', async () => {
    render(<App />)
    fireEvent.click(button('New Arrivals'))
    expect(screen.getByText('Shampoo')).toBeTruthy()
    fireEvent.click(button('Search products'))
    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: 'shampoo' },
    })
    expect(drawer().getAllByRole('link')).toHaveLength(1)
    fireEvent.click(drawer().getByText('Shampoo'))
    expect(location.pathname).toBe('/products/shampoo')
  })
  it('does not charge for stale or sold-out cart entries', () => {
    localStorage.setItem(
      storageKey,
      JSON.stringify({ 'body-lotion': 2, removed: 2, soap: 1, shampoo: -4 }),
    )
    expect(summarize(loadCart()).total).toBe(53)
    localStorage.setItem(storageKey, 'bad data')
    expect(loadCart()).toEqual({})
  })
})

describe('Utility and mobile interactions', () => {
  it('only shows the extra campaign action after the intro purchase control scrolls away', () => {
    history.replaceState({}, '', '/campaign')
    const view = render(<App />)
    const cta = screen.getAllByText('Get the Starter Kit')[0].parentElement!
    const rect = vi.spyOn(cta, 'getBoundingClientRect')
    rect.mockReturnValue(new DOMRect(0, -100, 100, 50))
    fireEvent.scroll(window)
    expect(view.container.querySelector('.sticky')).toBeTruthy()
    rect.mockReturnValue(new DOMRect(0, 10, 100, 50))
    fireEvent.scroll(window)
    expect(view.container.querySelector('.sticky')).toBeNull()
  })
  it('supports opening and dismissing navigation and the empty cart', () => {
    render(<App />)
    fireEvent.click(button('Open menu'))
    expect(drawer().getByText('Body')).toBeTruthy()
    fireEvent.click(drawer().getByText('Hair'))
    expect(location.pathname).toBe('/shop/hair')
    fireEvent.click(button(/Open cart/))
    expect(drawer().getByText('Your cart is empty')).toBeTruthy()
    fireEvent.click(drawer().getByText('Shop the Starter Kit'))
    expect(location.pathname).toBe('/products/starter-kit')
  })
  it('validates signup and makes its preview status clear', () => {
    render(<App />)
    const email = screen.getByLabelText('Email address')
    fireEvent.change(email, { target: { value: 'invalid' } })
    fireEvent.click(button('Sign up'))
    expect(screen.queryByRole('status')).toBeNull()
    fireEvent.change(email, { target: { value: 'demo@example.com' } })
    fireEvent.click(button('Sign up'))
    expect(screen.getByRole('status').textContent).toContain('preview')
  })
  it('offers recovery from missing pages', () => {
    history.replaceState({}, '', '/not-a-route')
    render(<App />)
    fireEvent.click(screen.getByText('Home'))
    expect(location.pathname).toBe('/')
  })
})
