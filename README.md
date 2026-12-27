# Octane

**Complete · PROJECT-OVERVIEW.md · React and TypeScript prototype**

A responsive men’s skincare storefront built with React, TypeScript and Vite. The implementation uses the [Octane Figma design](https://www.figma.com/design/tL5pctB49TrQMj055Tbf0c/Octane?node-id=0-1) as a reference. The original Figma file is unchanged.

## Run locally

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173/).

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Vitest and React Testing Library checks |
| `npm run lint` | Check TypeScript and React code with ESLint |
| `npm run build` | Check types and build production assets into `dist/` |
| `npm run preview` | Serve the built site locally |

For static hosting, serve existing assets directly and rewrite other paths to `index.html` so deep links work.

## Try the two shopping flows

1. Open [the campaign](http://localhost:5173/campaign), select **Get the Starter Kit**, then **Checkout**. Enter sample contact and US delivery details. Switch delivery methods, review the total and place a demo order.
2. Open [the homepage](http://localhost:5173/), choose **Shop → Face → Face Wash**, change the quantity and add it to the cart. Open the full cart, adjust or remove items, and check the empty cart links.

The store also includes `/shop`, `/shop/face`, `/shop/body`, `/shop/hair`, `/products/starter-kit`, `/routine`, `/about`, `/contact`, `/faqs`, `/shipping`, `/privacy` and `/terms`. Unknown URLs show a recovery page.

## Design and developer handoff

- **Layout** uses a maximum content width of 1720 px with 4.3vw desktop gutters and three product columns. Spacing tightens at 1050 px. At 760 px and below the menu collapses, the portrait hero takes over, collections use two columns and featured products scroll horizontally. Product details and checkout stack vertically.
- **Campaign** uses a compact header and footer. On mobile the purchase bar appears once the original purchase action scrolls above the viewport. It disappears when that action comes back into view.
- **Assets** include the redrawn logo in `public/octane.svg`, generated WebP campaign photos, pack shots, texture samples and application images in `public/images/`. Archivo and Inter are bundled locally through Fontsource. Design tokens and responsive rules live in `src/index.css`.
- **Catalog and components** live in `src/catalog.ts`, `src/Pages.tsx`, `src/Shared.tsx` and `src/Navigation.tsx`. The eight individual pages share a template with the kit. The soap bar demonstrates sold-out behavior.
- **Purchase flow** uses `src/store.ts` and `src/Commerce.tsx`. Product IDs and quantities persist in local storage. Guest details and the demo receipt stay in memory. A refresh clears the receipt. Checkout never requests real card data.
- **Verification** covered both purchase flows, all nine product routes, mobile interactions, signup validation, search, missing pages and cart recovery. Chrome checks found no horizontal overflow on 15 routes at 320, 390, 768, 1024 and 1440 px.

## Before a public launch

1. Approve or replace generated imagery, names, prices, ingredient lists, usage directions, SPF and other claims. Reviews are omitted pending verified quotes.
2. Confirm the sample $59 kit, $50 free shipping threshold, US delivery region, prices including tax, returns, inventory, privacy and terms. Replace the support and social placeholders.
3. Connect a commerce platform for inventory, server-calculated prices and tax, payment, order creation, confirmation and fulfillment. The current checkout simulates these steps. Signup previews the consent flow and contact prepares an email draft. Connect email services and any consented campaign analytics before launch.
