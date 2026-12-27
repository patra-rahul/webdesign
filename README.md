# Octane — Ecommerce Web Design Project

**[Visit the live demo](https://octane-webdesign.vercel.app)**

[![Octane homepage showing the Starter Kit with face wash, face cream and SPF 50 sunscreen](docs/homepage.png)](https://octane-webdesign.vercel.app)

Octane is a **frontend-only web design project** for a fictional men’s skincare brand. The goal was to turn the [Octane Figma design](https://www.figma.com/design/tL5pctB49TrQMj055Tbf0c/Octane?node-id=0-1) into a responsive, interactive ecommerce website using React and TypeScript.

**Octane is not a real store.** The products and prices are examples. Checkout runs entirely in the browser, with no ecommerce backend, payment processing or order fulfillment.

## From Figma to frontend

The Figma style guide and homepage hero set the direction for the typography, colors and layout. The project extends that design across the shopping experience, from browsing a collection on a phone to reviewing a cart on a desktop.

- Explore the homepage, Starter Kit campaign and product collections.
- Search the catalog, switch product images and build a skincare routine.
- Add items to the cart, adjust quantities and try the simulated checkout with sample details.

The frontend uses Vite for development and builds, CSS for responsive layouts, and GSAP for scrolling and animations.

## Run locally

With Node.js 24 and npm installed, run these commands from the project directory.

```sh
npm ci
npm run dev
```

Open the URL Vite prints in the terminal, usually [http://localhost:5173](http://localhost:5173).

## Project checks

- `npm test` runs the interaction tests.
- `npm run lint` checks the code with ESLint.
- `npm run build` checks TypeScript and builds the frontend into `dist/`.
