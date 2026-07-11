# AirBnC - Airbnb Clone

AirBnC is a modern, full-stack clone of the Airbnb web application. It replicates Airbnb's design, user experience, and core booking workflows. The platform allows users to browse and search property listings, view details, book stays for a date range, and manage their favorites.

## Tech Stack

*   **Frontend**: Next.js 14 (App Router) with TypeScript, React 18, Tailwind CSS, and Zustand.
*   **Backend**: Python 3 with FastAPI.
*   **Database**: SQLite (managed with SQLAlchemy ORM).
*   **UI Components**: `react-date-range` for professional calendar pickers, `react-hot-toast` for notifications.

## Architecture Overview

The application is built on a decoupled client-server architecture:
1.  **Next.js Client (`/app`)**: Handles all user interfaces, routing, and state management. Communicates with the backend exclusively via RESTful APIs. It implements the Next.js App Router for server-side rendering (SSR) benefits where applicable, and heavily utilizes React Server Components alongside Client Components for interactive features (e.g., search modals, reservation calendars).
2.  **FastAPI Server (`/backend`)**: A highly performant REST API serving JSON. It handles all business logic: filtering listings based on date availability and capacity, preventing overlapping bookings, and managing user relationships (reviews, favorites).
3.  **SQLite Database**: A local, file-based relational database (`airbnb.db`).

## Setup Instructions

### 1. Backend Setup
Navigate to the `backend` directory and set up a Python virtual environment:
```bash
cd backend
python -m venv venv

# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
```

Run the FastAPI server:
```bash
uvicorn main:app --reload
```
The API will be available at `http://localhost:8000`.

### 2. Frontend Setup
Open a new terminal and navigate to the project root:
```bash
npm install
npm run dev
```
The web application will be available at `http://localhost:3000`.

## Database Schema

The database relies on the following core entities and relationships:

*   **Users**: (`id`, `email`, `name`, `password`, `is_host`, `created_at`)
*   **Listings**: (`id`, `title`, `description`, `location`, `city`, `country`, `price_per_night`, `bedrooms`, `beds`, `bathrooms`, `max_guests`, `amenities`, `image_url`, `host_id`, `rating`, `created_at`). *Belongs to a User (Host).*
*   **Bookings**: (`id`, `listing_id`, `guest_id`, `check_in`, `check_out`, `total_price`, `guests`, `status`, `created_at`). *Belongs to a User and a Listing.*
*   **Reviews**: (`id`, `listing_id`, `user_id`, `rating`, `comment`, `created_at`). *Belongs to a User and a Listing.*
*   **Favorites**: (`id`, `user_id`, `listing_id`, `created_at`). *Many-to-many relationship mapping Users to their saved Listings.*

## API Overview

### Users
*   `POST /api/users/`: Create a new user.
*   `GET /api/users/{id}`: Get a user profile.
*   `GET /api/users/{id}/bookings`: Get all bookings for a user.
*   `GET /api/users/{id}/listings`: Get all listings hosted by a user.
*   `GET /api/users/{id}/favorites`: Get a user's wishlist/favorites.

### Listings
*   `GET /api/listings/`: Search all listings (supports query params: `city`, `min_price`, `max_price`, `guests`, `check_in`, `check_out`). Automatically filters out properties with overlapping bookings.
*   `POST /api/listings/`: Create a new listing.
*   `GET /api/listings/{id}`: Get listing details.
*   `PUT /api/listings/{id}`: Update a listing.
*   `DELETE /api/listings/{id}`: Delete a listing.

### Bookings
*   `POST /api/bookings/`: Create a reservation. Validates that the requested dates do not overlap with any existing confirmed bookings.

### Reviews & Favorites
*   `GET /api/listings/{id}/reviews`: Get all reviews for a listing.
*   `POST /api/reviews/`: Leave a new review. Automatically recalculates the property's average rating.
*   `POST /api/favorites/`: Add a listing to the user's favorites.
*   `DELETE /api/users/{user_id}/favorites/{listing_id}`: Remove a listing from favorites.

---
*Developed for the SDE Fullstack Assignment.*
