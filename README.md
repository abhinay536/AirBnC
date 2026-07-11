# AirBnC

AirBnC is a deployed full-stack property booking platform with a Next.js frontend and a FastAPI backend. The application supports property discovery, availability-aware search, reservations, reviews, favorites, and host-side listing management.

## Live Deployment

| Service | Platform | URL |
| --- | --- | --- |
| Web App | Vercel | [https://airbnc-pied.vercel.app](https://airbnc-pied.vercel.app) |
| API | Render | [https://airbnc-ei0d.onrender.com](https://airbnc-ei0d.onrender.com) |

## Production Stack

- **Frontend:** Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend:** FastAPI, SQLAlchemy, Pydantic
- **Database:** SQLite
- **Hosting:** Vercel for the web application, Render for the API service

## Deployment Architecture

The application is deployed as two independent services:

- **Vercel Web App:** Serves the Next.js application and communicates with the API through the public backend host.
- **Render API Service:** Runs the FastAPI application, manages persistence through SQLite, validates booking availability, calculates reservation totals, and serves listing, booking, review, favorite, and authentication endpoints.

The frontend never hardcodes backend routes directly. API traffic is routed through the configured public API host.

## Vercel Configuration

| Setting | Value |
| --- | --- |
| Framework | Next.js |
| Build Command | `npm run build` |
| Output | Managed by Vercel Next.js runtime |

### Environment Variables

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_API_HOST` | `https://airbnc-ei0d.onrender.com` |

## Render Configuration

| Setting | Value |
| --- | --- |
| Root Directory | `backend` |
| Runtime | Python |
| Python Version | `3.11.9` |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `uvicorn main:app --host 0.0.0.0 --port $PORT` |

The backend is configured for browser-based API access from the deployed frontend and exposes JSON endpoints under `/api`.

## API Surface

| Area | Endpoints |
| --- | --- |
| Health | `GET /` |
| Authentication | `POST /api/auth/register/`, `POST /api/auth/login/` |
| Users | `GET /api/users/`, `GET /api/users/{user_id}` |
| Listings | `GET /api/listings/`, `GET /api/listings/{listing_id}`, `POST /api/listings/`, `PUT /api/listings/{listing_id}`, `DELETE /api/listings/{listing_id}` |
| Bookings | `POST /api/bookings/`, `GET /api/users/{user_id}/bookings`, `GET /api/listings/{listing_id}/bookings` |
| Reviews | `GET /api/listings/{listing_id}/reviews`, `POST /api/reviews/` |
| Favorites | `GET /api/users/{user_id}/favorites`, `POST /api/favorites/`, `DELETE /api/users/{user_id}/favorites/{listing_id}` |

## Production Behavior

- Reservation pricing is calculated by the backend.
- Date overlap validation is enforced by the backend before a booking is confirmed.
- Listing search supports location, guest count, price range, and date availability filters.
- Reviews update listing ratings after submission.
- Favorites are stored by user and listing.

## Repository Structure

| Path | Purpose |
| --- | --- |
| `app/` | Next.js application routes, components, hooks, and API service client |
| `backend/` | FastAPI application, SQLAlchemy models, schemas, database configuration, and API routes |
| `public/` | Static frontend assets |
| `next.config.mjs` | Next.js production configuration |
| `backend/.python-version` | Render Python version pin |
