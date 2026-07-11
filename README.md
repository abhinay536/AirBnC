# AirBnC

AirBnC is a full-stack Airbnb-style booking app built with a Next.js 14 frontend and a FastAPI backend. Users can browse stays, search by city/date/guest count, view listing details, save favorites, book reservations, leave reviews, and manage hosted properties.

## Tech Stack

- Frontend: Next.js 14 App Router, React 18, TypeScript, Tailwind CSS
- Backend: FastAPI, SQLAlchemy, Pydantic
- Database: SQLite
- UI helpers: `react-date-range`, `react-hot-toast`, Zustand
- Frontend deployment target: Vercel
- Backend deployment target: Render

## Setup Instructions

### Requirements

- Node.js 18 or newer
- npm
- Python 3.11

### Frontend

Create a local environment file in the repository root:

```bash
cp .env.example .env.local
```

For local backend development, set:

```bash
NEXT_PUBLIC_API_HOST=http://localhost:8000
```

For the deployed backend, set:

```bash
NEXT_PUBLIC_API_HOST=https://airbnc-ei0d.onrender.com
```

Install dependencies and run the Next.js app:

```bash
npm install
npm run dev
```

The frontend runs at `http://localhost:3000`.

### Backend

From the repository root:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

```bash
# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Seed the SQLite database with realistic demo data:

```bash
python seed.py
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

The API runs at `http://localhost:8000`.

### Useful Commands

```bash
npm run build
npm run start
```

```bash
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000
```

## Demo Data

`backend/seed.py` resets the local SQLite tables and creates a richer demo dataset:

- 6 users, including hosts and guests
- 10 realistic listings across cities such as Miami, New York, Aspen, Los Angeles, San Francisco, Boston, Austin, Chicago, Scottsdale, and Cannon Beach
- Realistic listing titles, descriptions, prices, amenities, guest capacity, and remote property photos
- Confirmed future bookings to demonstrate availability filtering
- Reviews with calculated listing ratings
- Favorites for multiple demo guests

Demo login examples after seeding:

- `guest@example.com` / `password123`
- `mia.guest@example.com` / `password123`
- `leo.guest@example.com` / `password123`

Production data comes from the Render backend database, not from the frontend build. The FastAPI app checks for the rich demo dataset on startup and seeds it automatically when the database still has the older/smaller placeholder data. Set `DEMO_SEED_ON_START=false` in Render if you want to preserve manually entered production data instead.

## Architecture Overview

The app uses a decoupled client-server architecture.

### Frontend

The Next.js app lives in `app/`. It renders the main booking experience, route pages, modals, favorites, reservations, and listing management screens. API calls are centralized through `app/services/apiService.ts`, which reads `NEXT_PUBLIC_API_HOST`.

Important frontend areas:

- `app/page.tsx`: home page and listing grid
- `app/properties/[id]/page.tsx`: listing details, reviews, reservation sidebar
- `app/myfavorites/page.tsx`: saved listings
- `app/myreservations/page.tsx`: guest bookings and review flow
- `app/myproperties/page.tsx`: host listing creation/deletion
- `app/components/modals`: login, signup, search, and review modals

### Backend

The FastAPI app lives in `backend/`. `main.py` defines the HTTP API, `models.py` defines SQLAlchemy tables, `schemas.py` defines Pydantic request/response models, and `database.py` configures SQLite.

The backend owns business logic for:

- Search filters
- Date availability
- Overlapping booking prevention
- Total booking price calculation
- Favorites
- Reviews and average listing ratings
- Lightweight demo authentication

### Deployment

Vercel should build from the repository root and use:

```bash
NEXT_PUBLIC_API_HOST=https://airbnc-ei0d.onrender.com
```

Render should use the `backend` root directory:

```bash
Build Command: pip install -r requirements.txt
Start Command: uvicorn main:app --host 0.0.0.0 --port $PORT
```

Python is pinned with `backend/.python-version`.

For the demo deployment, leave `DEMO_SEED_ON_START` unset or set it to `true`. After pushing backend changes, redeploy the Render service so startup can refresh the SQLite demo data. Then hard refresh the Vercel site.

## Database Schema

### users

- `id`: integer primary key
- `email`: unique user email
- `name`: display name
- `password`: demo password value
- `is_host`: host flag
- `created_at`: creation timestamp

Relationships:

- A user can host many listings.
- A user can make many bookings.
- A user can write many reviews.
- A user can save many favorites.

### listings

- `id`: integer primary key
- `title`: listing title
- `description`: listing description
- `location`: street or neighborhood address
- `city`: listing city
- `country`: listing country
- `price_per_night`: nightly price
- `bedrooms`: bedroom count
- `beds`: bed count
- `bathrooms`: bathroom count
- `max_guests`: guest capacity
- `amenities`: comma-separated amenities
- `image_url`: local or remote image URL
- `host_id`: foreign key to `users.id`
- `rating`: calculated average rating
- `created_at`: creation timestamp

Relationships:

- A listing belongs to one host.
- A listing can have many bookings, reviews, and favorites.

### bookings

- `id`: integer primary key
- `listing_id`: foreign key to `listings.id`
- `guest_id`: foreign key to `users.id`
- `check_in`: check-in datetime
- `check_out`: check-out datetime
- `total_price`: calculated by the backend
- `guests`: guest count
- `status`: booking status, defaults to `confirmed`
- `created_at`: creation timestamp

### reviews

- `id`: integer primary key
- `listing_id`: foreign key to `listings.id`
- `user_id`: foreign key to `users.id`
- `rating`: integer rating
- `comment`: review body
- `created_at`: creation timestamp

### favorites

- `id`: integer primary key
- `user_id`: foreign key to `users.id`
- `listing_id`: foreign key to `listings.id`
- `created_at`: creation timestamp

## API Overview

Base URL:

```bash
http://localhost:8000
```

Production backend:

```bash
https://airbnc-ei0d.onrender.com
```

### Health

- `GET /`: API health message

### Authentication

- `POST /api/auth/register/`
  - Body: `{ "email": string, "password1": string, "password2": string, "name"?: string }`
  - Returns: `{ access, refresh, user }`

- `POST /api/auth/login/`
  - Body: `{ "email": string, "password": string }`
  - Returns: `{ access, refresh, user }`

### Users

- `POST /api/users/`
  - Body: `UserCreate`
  - Creates a user.

- `GET /api/users/`
  - Returns all users.

- `GET /api/users/{user_id}`
  - Returns one user.

- `GET /api/users/{user_id}/bookings`
  - Returns bookings where the user is the guest.

- `GET /api/users/{user_id}/listings`
  - Returns listings where the user is the host.

- `GET /api/users/{user_id}/favorites`
  - Returns the user's saved listings.

### Listings

- `GET /api/listings/`
  - Query params: `skip`, `limit`, `city`, `min_price`, `max_price`, `guests`, `check_in`, `check_out`
  - Date filters remove listings with overlapping confirmed bookings.

- `GET /api/listings/{listing_id}`
  - Returns listing details.

- `POST /api/listings/?host_id={host_id}`
  - Body: `ListingCreate`
  - Creates a listing for a host.

- `PUT /api/listings/{listing_id}`
  - Body: `ListingCreate`
  - Updates a listing.

- `DELETE /api/listings/{listing_id}`
  - Deletes a listing and related child records through model cascades.

- `GET /api/listings/{listing_id}/bookings`
  - Returns bookings for one listing.

### Bookings

- `POST /api/bookings/?guest_id={guest_id}`
  - Body: `{ "listing_id": number, "check_in": ISO datetime, "check_out": ISO datetime, "guests": number }`
  - Calculates `total_price` on the backend.
  - Rejects overlapping confirmed bookings.

### Reviews

- `GET /api/listings/{listing_id}/reviews`
  - Returns reviews for one listing.

- `POST /api/reviews/?user_id={user_id}`
  - Body: `{ "listing_id": number, "rating": number, "comment": string }`
  - Creates a review and recalculates the listing average rating.

### Favorites

- `POST /api/favorites/?user_id={user_id}`
  - Body: `{ "listing_id": number }`
  - Adds a saved listing.

- `DELETE /api/users/{user_id}/favorites/{listing_id}`
  - Removes a saved listing.
