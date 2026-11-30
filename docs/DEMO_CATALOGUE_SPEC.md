# Demo Catalogue Frontend Specification

**Status:** Implementation specification — documentation only  
**Scope:** A read-only, clearly labelled demonstration of the 30 prepared catalogue examples.  
**Authoritative data:** `docs/demo-catalogue-import-review.json`  
**Images:** `public/demo-products/`

## 1. Purpose

Provide visitors and the owner with a realistic way to inspect the prepared 30-product catalogue without pretending that the products are live supplier offers. The demonstration is separate from the operational marketplace.

## 2. Route and navigation

- Implement a dedicated page at `/demo-catalogue`.
- Do not replace, intercept or modify the existing public marketplace product catalogue, homepage product search, category routes or provider pages.
- The demo page may be linked from an appropriately labelled demonstration entry point. Do not place demo items into live product search results or live category counts.
- The route is read-only and requires no account or provider login.

## 3. Data and image source

- Load the 30 records from `docs/demo-catalogue-import-review.json` using a safe application-side static import or equivalent build-time local data access.
- Use each record's `imageUrl` to display the corresponding static asset from `public/demo-products/`.
- Do not fetch product records from Prisma, Supabase or the live product API.
- Do not upload these assets to Supabase Storage for this demo.
- Do not add a seed script, database migration, provider record, category record or import endpoint.
- Treat the JSON as demonstration content only; do not reuse it as a production import payload.

## 4. Required presentation

Each product card should show:
- Product image.
- Product name.
- Category.
- Demonstration price in PGK and unit.
- Short description/specification.
- A clear DEMO label.

The page must display a prominent notice explaining:
- These are demonstration examples, not confirmed supplier listings.
- Prices are illustrative only and are not supplier quotations.
- Product dimensions, grades, availability and specifications may be assumptions.
- No supplier, brand, stock or certification is represented as verified.

The price must never be styled or worded as a verified supplier price. Do not show fake supplier names, provider badges, locations, stock quantities, verification marks or delivery promises.

## 5. Discovery controls

- Provide client-side text search across product name and description.
- Provide category filtering using the category names already in the JSON.
- Provide a clear way to reset filters and show the full set.
- Show a useful empty state when no products match.
- Keep the interface usable on Android-sized screens and low-bandwidth connections. Use appropriately sized responsive images and avoid unnecessary heavy dependencies.

## 6. Interaction boundaries

- No add-to-cart, checkout, order, booking, quotation or enquiry submission for demo items.
- No provider contact details or supplier identity should be invented.
- If a future design adds a call-to-action, it must not submit a live marketplace request or imply stock availability. That requires a separate reviewed specification.

## 7. Accessibility and quality

- Use meaningful image alt text based on the product name.
- Ensure controls have accessible labels and visible keyboard focus.
- Maintain readable contrast and touch-friendly controls.
- Confirm all 30 image paths resolve, including `/demo-products/14-construction-adhesive.jpg`.
- Confirm search, category filter, reset and empty state work.
- Confirm no demo record appears in live marketplace product queries or APIs.

## 8. Security and production safeguards

- Keep all existing provider ownership, listing visibility, authorization and RLS rules unchanged.
- Do not weaken the live product query's ACTIVE listing/provider/category requirements.
- Do not create fictitious providers or mark any demo item ACTIVE.
- Do not change Supabase schema, production data, storage, secrets or Render configuration for this feature.
- Do not deploy to Render as part of implementing or reviewing this specification. Deployment remains a separate owner-controlled step.

## 9. Acceptance criteria

1. `/demo-catalogue` displays exactly 30 demo records from the local JSON source.
2. All 30 images load from `public/demo-products/`.
3. DEMO labelling and the illustrative-price notice are always visible.
4. Search, category filter, reset and no-results state function correctly.
5. Mobile layout works on a narrow Android viewport.
6. No demo item is inserted into live marketplace product results, APIs or database.
7. Existing live marketplace behaviour and security rules are unchanged.
8. Automated tests cover the data count, required labels, filters and image paths where practical.

## 10. Explicitly out of scope

- Production import or database seeding.
- Supabase Storage upload.
- Provider or supplier account creation.
- Real supplier pricing research or verification.
- Live listing activation.
- Cart, checkout, payment, RFQ, enquiry or order workflows.
- Render deployment.
