# orders-api

Small Express + TypeScript API for managing orders.

Run: `npm run dev`

## Endpoints
- GET /health
- GET /orders
- GET /orders/:id
- POST /orders
- DELETE /orders/:id
Search helpers live in src/utils/search.ts
Pagination helper lives in src/utils/paginate.ts
Filters live in src/utils/filter.ts
Revenue helper: revenue in src/utils/summary.ts
Summary helpers: averagePaidOrder in src/utils/summary.ts
Discount helper: discountedTotal in src/utils/discount.ts
Discount helpers: bulkDiscount in src/utils/discount.ts

Label helpers live in src/utils/label.ts
CSV helpers live in src/utils/csv.ts
Branch protection is on for main: changes go through pull requests.
Webhooks: signPayload and isValidSignature in src/utils; set WEBHOOK_SECRET in your environment.
