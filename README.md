# ShopNest — E-Commerce & Order Management System

ShopNest is a complete MERN stack e-commerce application built for the **Full Stack Web Development capstone project**. Customers can browse and search products, manage a cart and wishlist, place orders, track order status and review products. Admins can manage the catalog, categories, orders and review moderation from a dedicated dashboard.

> **Demo checkout:** no real payment gateway is connected. Orders use Cash on Delivery or a simulated "Demo Card" option. No card details are collected.

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Screens](#screens)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [MongoDB Atlas setup](#mongodb-atlas-setup)
- [Demo accounts](#demo-accounts)
- [Available scripts](#available-scripts)
- [API overview](#api-overview)
- [Business rules](#business-rules)
- [Deployment notes](#deployment-notes)
- [Security notes](#security-notes)
- [Known limitations](#known-limitations)
- [Capstone requirements checklist](#capstone-requirements-checklist)

---

## Features

### Customer

- Register, log in and log out with secure cookie-based sessions.
- Browse products by category.
- Search product names, descriptions and brands.
- Filter by category and price range, sort by newest, price, rating or name.
- Product detail pages with images, stock, rating summary and approved reviews.
- Shopping cart with quantity updates, removal and stock validation.
- Wishlist with one-click add/remove.
- Checkout with a shipping address and demo payment method.
- Order history, order detail pages and a visual status timeline.
- Cancel a pending order; stock is returned automatically.
- Submit one review per product, with star rating and optional title.
- Reviews are moderated before appearing publicly; verified purchases receive a badge.
- Profile management: name, email, password, saved addresses.

### Admin

- Dedicated admin dashboard with revenue, order, product and customer counts.
- Recent orders and low-stock alerts.
- Create, edit, hide and delete products.
- Manage categories.
- View all orders and move them through `Pending → Processing → Shipped → Delivered`.
- Cancel orders as an admin; stock is restored.
- Approve, unapprove and delete reviews.
- Review product rating averages update automatically after moderation.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Tailwind CSS |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Authentication | JWT stored in an httpOnly cookie, bcrypt password hashing |
| Validation | express-validator |
| HTTP client | Axios |
| Icons / feedback | lucide-react, react-hot-toast |

---

## Screens

The app includes a responsive storefront, product pages, cart/checkout, order tracking, profile settings and a full admin console.

A complete capstone report with screenshots and documentation is included:

- [ShopNest Project Report (PDF)](docs/ShopNest-Project-Report.pdf)
- Source screenshots: `docs/screenshots/`
- Editable report source: `docs/report.html`

Captured screens:

```text
docs/screenshots/01-home.jpg
docs/screenshots/02-shop.jpg
docs/screenshots/03-product-detail.jpg
...
docs/screenshots/15-admin-reviews.jpg
```

---

## Project structure

```text
.
├── client/                    # React + Vite frontend
│   ├── src/
│   │   ├── api/               # Axios client and endpoint helpers
│   │   ├── components/        # Shared UI components
│   │   ├── context/           # Auth, cart and wishlist state
│   │   ├── pages/             # Customer and admin pages
│   │   └── utils/             # Formatting helpers
│   ├── index.html
│   └── vite.config.js
├── server/                    # Express API
│   ├── config/                # MongoDB connection
│   ├── controllers/           # Route handlers
│   ├── middleware/            # Auth, validation and error handling
│   ├── models/                # Mongoose schemas
│   ├── routes/                # Express routers
│   ├── seed/                  # Demo data script
│   ├── utils/                 # Pricing, tokens, cart and rating utilities
│   ├── app.js                 # Express application
│   └── server.js              # Server bootstrap
├── package.json               # Root scripts
└── README.md
```

---

## Getting started

### Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- A MongoDB Atlas account (free M0 tier is enough)

### 1. Install dependencies

From the project root:

```bash
npm run install:all
```

This installs the root, server and client dependencies.

### Quick demo without Atlas (optional)

If you want to try the app immediately without creating a MongoDB Atlas cluster:

```bash
npm run dev:memory
```

This starts a temporary in-memory MongoDB, seeds the demo data, runs the API and starts the Vite frontend. Data disappears when you stop the process. Use the normal Atlas setup below for a persistent database.

### 2. Configure the server environment

Create `server/.env` from `server/.env.example`:

```bash
cp server/.env.example server/.env
```

On Windows PowerShell:

```powershell
Copy-Item server/.env.example server/.env
```

Fill in your MongoDB Atlas connection string and a long random JWT secret:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/shopnest?retryWrites=true&w=majority
JWT_SECRET=replace-with-a-long-random-secret
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Never commit `server/.env`. It is already listed in `.gitignore`.

### 3. Seed demo data

```bash
npm run seed
```

This clears the ShopNest collections and inserts demo users, categories, products, reviews and orders. **Do not run it against a production database.**

### 4. Run the app

```bash
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:5000/api
- Health check: http://localhost:5000/api/health

The Vite dev server proxies `/api` requests to Express, so cookies work on `localhost` without extra CORS configuration.

### 5. Production build (optional)

```bash
npm run build
npm start
```

The Express server automatically serves `client/dist` when it exists. Open http://localhost:5000.

---

## MongoDB Atlas setup

1. Create a free account at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Create a free **M0** cluster.
3. Under **Database Access**, create a database user with a strong password.
4. Under **Network Access**, add your current IP address. For local development only, you can temporarily allow `0.0.0.0/0`, but remove it afterwards.
5. Click **Connect → Drivers** and copy the connection string.
6. Replace `<username>` and `<password>`, and make sure the database name is `shopnest`.
7. Paste the URI into `server/.env` as `MONGO_URI`.

Example:

```env
MONGO_URI=mongodb+srv://shopnest_user:MyStrongPassword@cluster0.abcde.mongodb.net/shopnest?retryWrites=true&w=majority
```

If your password contains special characters, URL-encode it.

---

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@shopnest.com` | `Admin@123` |
| Customer | `demo@shopnest.com` | `Demo@123` |
| Reviewer | `aarav@example.com` | `Demo@123` |
| Reviewer | `priya@example.com` | `Demo@123` |

The demo customer has saved addresses, two seeded orders and approved reviews. The admin account can access the full admin console.

> These are demo credentials. Change or remove them before using this project for anything beyond a capstone demonstration.

---

## Available scripts

From the project root:

| Script | Description |
|---|---|
| `npm run install:all` | Install root, server and client dependencies |
| `npm run dev` | Run Express and Vite together |
| `npm run dev:memory` | Run the full app with a temporary seeded in-memory database |
| `npm run test` | Run the API smoke test against an in-memory database |
| `npm run test:seed` | Verify that the seed script produces the expected data |
| `npm run server` | Run only the Express API with nodemon |
| `npm run client` | Run only the Vite frontend |
| `npm run seed` | Seed demo data |
| `npm run build` | Build the production frontend |
| `npm start` | Start the Express server |

From `server/`:

| Script | Description |
|---|---|
| `npm run dev` | Start the API with nodemon |
| `npm run dev:memory` | Start the API with a temporary seeded in-memory database |
| `npm start` | Start the API with Node |
| `npm run seed` | Seed demo data |
| `npm test` | Run the API smoke test |
| `npm run test:seed` | Verify the seed script |

---

## API overview

Base URL: `/api`

### Auth

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Create an account |
| POST | `/auth/login` | Public | Log in and set the auth cookie |
| POST | `/auth/logout` | Public | Clear the auth cookie |
| GET | `/auth/me` | Logged in | Current user profile |
| PUT | `/auth/profile` | Logged in | Update name/email |
| PUT | `/auth/password` | Logged in | Change password |
| POST | `/auth/addresses` | Logged in | Add a saved address |
| DELETE | `/auth/addresses/:addressId` | Logged in | Remove a saved address |

### Catalog

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/products` | Public | List, search, filter, sort and paginate |
| GET | `/products/:id` | Public | Product by ID or slug |
| GET | `/products/admin/all` | Admin | All products, including hidden |
| POST | `/products` | Admin | Create a product |
| PUT | `/products/:id` | Admin | Update a product |
| DELETE | `/products/:id` | Admin | Delete a product |
| GET | `/categories` | Public | Categories with product counts |
| POST | `/categories` | Admin | Create a category |
| PUT | `/categories/:id` | Admin | Update a category |
| DELETE | `/categories/:id` | Admin | Delete an empty category |

### Cart & wishlist

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/cart` | Logged in | Get the current cart |
| POST | `/cart` | Logged in | Add a product |
| PATCH | `/cart/:productId` | Logged in | Update quantity |
| DELETE | `/cart/:productId` | Logged in | Remove an item |
| DELETE | `/cart` | Logged in | Clear the cart |
| GET | `/wishlist` | Logged in | Get the wishlist |
| POST | `/wishlist/:productId` | Logged in | Toggle a wishlist item |

### Orders

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/orders` | Logged in | Place an order from the cart |
| GET | `/orders/mine` | Logged in | Current user's order history |
| GET | `/orders/:id` | Owner/Admin | Order detail |
| PATCH | `/orders/:id/cancel` | Owner | Cancel a pending order |
| GET | `/admin/orders` | Admin | All orders |
| PATCH | `/admin/orders/:id/status` | Admin | Update order status |
| GET | `/admin/stats` | Admin | Dashboard statistics |

### Reviews

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/products/:productId/reviews` | Public | Approved reviews and rating summary |
| POST | `/products/:productId/reviews` | Logged in | Submit a review (pending approval) |
| GET | `/reviews/mine/:productId` | Logged in | Current user's review for a product |
| PUT | `/reviews/:id` | Owner | Edit a review (re-enters moderation) |
| DELETE | `/reviews/:id` | Owner/Admin | Delete a review |
| GET | `/reviews/admin` | Admin | All reviews, filterable by approval |
| PATCH | `/reviews/admin/:id/approve` | Admin | Approve or hide a review |

---

## Business rules

- **Shipping:** free over ₹999; otherwise ₹49.
- **Payments:** `COD` leaves payment pending until delivery; `Demo Card` marks the order paid immediately. No real gateway exists.
- **Stock:** validated before checkout. Stock is decremented atomically when an order is placed, returned when an order is cancelled, and restored once only.
- **Order statuses:** `Pending`, `Processing`, `Shipped`, `Delivered`, `Cancelled`.
- **Cancellation:** customers can cancel only `Pending` orders. Admins can cancel orders that are not delivered or already cancelled.
- **Reviews:** one review per customer per product. New and edited reviews require admin approval. Product rating averages are recalculated after approval, hiding or deletion.
- **Verified purchase:** a review receives the badge if the customer has a non-cancelled order containing that product.

---

## Deployment notes

The easiest deployment is a **single Node service** because Express serves the built React app.

### Render / Railway / similar

- **Build command:** `npm run install:all && npm run build`
- **Start command:** `npm start`
- **Environment variables:**
  - `MONGO_URI` — MongoDB Atlas URI
  - `JWT_SECRET` — long random secret
  - `NODE_ENV=production`
  - `CLIENT_URL=https://your-deployed-domain.example`
  - `PORT` — usually provided by the platform

### Atlas production checklist

- Create a dedicated database user with limited permissions.
- Restrict network access to your hosting provider's IPs where possible.
- Do not run the seed script against production.
- Change the demo credentials or remove the demo users.

### Separate frontend hosting

If the React app is hosted separately (for example on Vercel) from the Express API:

- Set `VITE_API_URL=https://your-api.example.com/api` before building the client.
- Set `CLIENT_URL=https://your-frontend.example.com` on the server.
- Use HTTPS so the `secure` + `sameSite=none` cookie settings work.

---

## Security notes

- Passwords are hashed with bcrypt.
- JWTs are stored in httpOnly cookies rather than localStorage.
- Auth routes are rate-limited.
- Helmet is enabled.
- Server-side validation is applied to auth, product, cart and order inputs.
- Admin routes require both authentication and the `admin` role.
- Environment secrets are ignored by Git.
- Demo card checkout is simulated; no payment data is collected.

For a real production store, add CSRF protection, email verification, password reset, audit logging, real payment integration, image uploads and stricter rate limits.

---

## Known limitations

- No real payment gateway.
- Product images are URL-based; there is no file upload in the initial version.
- No email or SMS notifications.
- Order status transitions are managed manually by an admin.
- The automated tests cover API flows and seed data; they do not include browser/UI end-to-end tests.

---

## Capstone requirements checklist

| Requirement | Status |
|---|---|
| User authentication | ✅ Register, login, logout, httpOnly JWT cookie, roles |
| Product listing and category management | ✅ Storefront, category filters, admin CRUD |
| Product search and filters | ✅ Search, category, price range, sorting, pagination |
| Shopping cart and wishlist | ✅ Server-side cart and wishlist with stock checks |
| Place orders and view order history | ✅ Checkout, order history, order detail and status timeline |
| Admin product and order management | ✅ Admin dashboard, product CRUD, order status updates |
| Extra: reviews and ratings | ✅ Moderated reviews, star ratings, verified purchase badge |

---

## License

This project was built for educational and capstone purposes. You may adapt it for your own learning or portfolio.
