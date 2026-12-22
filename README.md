# TravelNest – The Home Rental Platform

## 1. What Is This Project?
TravelNest is a full-stack web application where users can browse, list, review, and manage vacation rentals and unique stays. Property hosts can create listings with photo uploads and automatic map coordinates, while travelers can search destinations, filter by category, view interactive maps, and leave reviews.

---

## 2. Tech Stack

### Frontend (`client/`)
- **React 19** — Component-based single-page application (SPA) UI.
- **Vite 6** — Fast development server (with `/api` proxy to the backend) and production bundler.
- **React Router v7** — Client-side routing and protected routes.
- **Leaflet** — Interactive OpenStreetMap maps on listing detail pages.
- **Plus Jakarta Sans & Font Awesome** — Typography and icons.

### Backend (`backend/`)
- **Node.js & Express 5** — RESTful JSON API server (and static host for the built React app).
- **MongoDB & Mongoose** — Database persistence for users, listings, and reviews.
- **JSON Web Tokens (`jsonwebtoken`) & `bcryptjs`** — Stateless JWT authentication (`Authorization: Bearer <token>`) and password hashing.
- **Cloudinary & Multer** — Cloud image upload and storage (`TravelNest_DEV` folder, 5MB file limit).
- **Joi** — Request payload validation for auth, listings, and reviews.
- **OpenStreetMap Nominatim** — Geocoding listing addresses into GeoJSON coordinates.

---

## 3. Project Folder Structure

```text
TravelNest Project/
├── backend/
│   ├── controllers/
│   │   ├── listings.js       # Listing CRUD, geocoding, Cloudinary cleanup
│   │   ├── review.js         # Create and delete listing reviews
│   │   └── users.js          # Signup, login, current-user (/me), logout
│   ├── init/
│   │   ├── data.js           # Sample listings dataset
│   │   └── index.js          # MongoDB seed script
│   ├── models/
│   │   ├── listing.js        # Listing schema + cascade review cleanup hook
│   │   ├── review.js         # Review schema (rating 1-5, comment, author)
│   │   └── user.js           # User schema (bcrypt + legacy PBKDF2 support)
│   ├── routes/
│   │   ├── listing.js        # /api/listings routes
│   │   ├── review.js         # /api/listings/:id/reviews routes
│   │   └── user.js           # /api/auth routes
│   ├── utils/
│   │   ├── ExpressError.js   # Custom HTTP error class
│   │   └── wrapAsync.js      # Async route error wrapper
│   ├── .env                  # Backend environment variables (gitignored)
│   ├── app.js                # Express app setup, CORS, API routes, SPA fallback
│   ├── cloudConfig.js        # Cloudinary + Multer storage configuration
│   ├── middleware.js         # JWT verification, ownership checks, Joi validation
│   ├── package.json
│   └── schema.js             # Joi schemas & valid listing categories
├── client/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js     # Fetch wrapper attaching Bearer JWT from localStorage
│   │   ├── components/
│   │   │   ├── FlashAlert.jsx     # Auto-dismissing toast alerts
│   │   │   ├── Footer.jsx         # Footer links & socials
│   │   │   ├── ListingForm.jsx    # Shared form for creating & editing listings
│   │   │   ├── ListingMap.jsx     # Leaflet map component
│   │   │   ├── Navbar.jsx         # Navigation, search bar, auth links
│   │   │   └── ProtectedRoute.jsx # Redirects unauthenticated users to /login
│   │   ├── constants/
│   │   │   └── categories.js # Listing categories and fallback image
│   │   ├── context/
│   │   │   ├── AuthContext.jsx    # Auth state, token hydration, login/signup/logout
│   │   │   └── FlashContext.jsx   # Global toast notification state
│   │   ├── pages/
│   │   │   ├── EditListingPage.jsx
│   │   │   ├── ListingDetailPage.jsx
│   │   │   ├── ListingsPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── NewListingPage.jsx
│   │   │   ├── NotFoundPage.jsx
│   │   │   └── SignupPage.jsx
│   │   ├── styles/
│   │   │   └── global.css
│   │   ├── App.jsx           # React Router routes
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js        # Dev server on :5173 with /api proxy to :8080
├── .gitignore
├── package.json              # Root workspace scripts (start, backend, client, build)
└── README.md
```

---

## 4. How It Works (Architecture & Auth Flow)

1. **Client-Server Separation:** The React frontend (`client/`) communicates exclusively with the Express REST API (`backend/`) under `/api/*`.
2. **Stateless JWT Authentication:**
   - When a user signs up or logs in via `/api/auth/signup` or `/api/auth/login`, the backend validates credentials and signs a 7-day JWT.
   - The React client stores the token in `localStorage` (`travelnest_jwt_token`) and automatically attaches `Authorization: Bearer <token>` to API requests via `client/src/api/client.js`.
   - On page reload, `AuthContext` calls `GET /api/auth/me` to verify the stored token and restore the signed-in user.
   - Protected backend endpoints verify the JWT in `isLoggedIn` (`backend/middleware.js`), and `isOwner` / `isReviewAuthor` enforce resource ownership.
3. **Production Serving:** When `client/dist/` exists (created via `npm run build`), `backend/app.js` serves the built React app statically and routes non-`/api` paths to `client/dist/index.html`.

---

## 5. Setup & Running Locally

### 1. Install Dependencies
Install packages for both `backend` and `client`:
```bash
cd backend && npm install
cd ../client && npm install
```

### 2. Configure Environment Variables
Create `backend/.env` with the following keys:
```env
ATLASDB_URL=your_mongodb_connection_string
CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret
JWT_SECRET=your_jwt_signing_secret
PORT=8080
```
*(Optional: `CLIENT_URL` for CORS in production; defaults to `http://localhost:5173` and `http://127.0.0.1:5173`. If `JWT_SECRET` is omitted, the backend falls back to `SECRET` or `SESSION_SECRET`.)*

### 3. Run in Development Mode (Hot Reload)
Run the backend and frontend in two terminals:

**Terminal 1 — Backend (`http://localhost:8080`):**
```bash
cd backend
npm run dev
```

**Terminal 2 — React Client (`http://localhost:5173`):**
```bash
npm run client
```
Vite automatically proxies `/api/*` requests to `http://localhost:8080`.

### 4. Run in Production Mode (Single Server)
Build the React app and start Express from the project root:
```bash
npm run build
npm start
```
Then open `http://localhost:8080`.

### 5. Optional: Seed Sample Listings
```bash
cd backend
node init/index.js
```

---

## 6. Frontend Routes (`client/src/App.jsx`)

| Path | Access | Description |
| --- | --- | --- |
| `/` | Public | Redirects to `/listings` |
| `/listings` | Public | Browse, search, and filter listings by category (+ 18% GST toggle) |
| `/listings/new` | Protected | Create a new listing with image upload |
| `/listings/:id` | Public | Listing details, reviews, host info, and Leaflet map |
| `/listings/:id/edit` | Protected (Owner) | Edit an existing listing |
| `/login` | Public | User login |
| `/signup` | Public | User registration |

---

## 7. API Endpoints (`backend/`)

### Health
- `GET /api/health` — Returns `{ status: "ok" }`.

### Authentication (`/api/auth`)
- `POST /api/auth/signup` — Register a new user (`username`, `email`, `password`) and return `{ token, user }`.
- `POST /api/auth/login` — Authenticate by `username` (or `email`) and `password`; returns `{ token, user }`.
- `GET /api/auth/me` *(Protected)* — Verify JWT and return `{ user }`.
- `POST /api/auth/logout` — Clears `token` cookie if present and confirms logout.

### Listings (`/api/listings`)
- `GET /api/listings` — List all properties (supports `?category=` and `?search=`).
- `GET /api/listings/:id` — Get a single listing with populated `owner` and `reviews`.
- `POST /api/listings` *(Protected)* — Create a listing (`multipart/form-data` with `image`).
- `PUT /api/listings/:id` *(Protected, Owner only)* — Update a listing and optionally replace its image.
- `DELETE /api/listings/:id` *(Protected, Owner only)* — Delete a listing, its Cloudinary image, and associated reviews.

### Reviews (`/api/listings/:id/reviews`)
- `POST /api/listings/:id/reviews` *(Protected)* — Add a review (`rating`, `comment`).
- `DELETE /api/listings/:id/reviews/:reviewId` *(Protected, Review Author only)* — Delete a review.

---

## 8. Database Models (`backend/models/`)

- **User (`user.js`)**: `username` (unique), `email` (unique, lowercase), `password` (bcrypt-hashed, `select: false`), plus optional legacy `hash`/`salt` fields (`select: false`) for backwards compatibility.
- **Listing (`listing.js`)**: `title`, `description`, `image` (`url`, `filename`), `price`, `location`, `country`, `geometry` (GeoJSON `Point` `[lng, lat]`), `category`, `owner` (`User` ref), `reviews` (`Review` refs). Includes a `findOneAndDelete` post-hook to delete associated reviews.
- **Review (`review.js`)**: `comment`, `rating` (1–5), `createdAt`, `author` (`User` ref).

---

## 9. Troubleshooting

- **MongoDB connection fails:** Verify `ATLASDB_URL` in `backend/.env` and ensure your IP is allowed in MongoDB Atlas.
- **401 Unauthorized on protected actions:** Ensure you are logged in so `Authorization: Bearer <token>` is sent, and check that `JWT_SECRET` (or `SECRET`) is consistent across restarts.
- **Image upload fails:** Double-check `CLOUD_NAME`, `CLOUD_API_KEY`, and `CLOUD_API_SECRET` in `backend/.env` and keep images under 5MB (`png`, `jpg`, `jpeg`).
- **Port 8080 or 5173 already in use:** Stop the existing Node/Vite process or update `PORT` in `backend/.env`.
