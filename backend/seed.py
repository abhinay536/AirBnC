from datetime import datetime, timedelta

import models
from database import SessionLocal, engine

models.Base.metadata.create_all(bind=engine)


DEMO_LISTING_MARKER = "Oceanfront bungalow with private deck"
DEMO_LISTING_COUNT = 10


def should_seed_demo_data(db):
    listing_count = db.query(models.Listing).count()
    marker_listing = (
        db.query(models.Listing)
        .filter(models.Listing.title == DEMO_LISTING_MARKER)
        .first()
    )
    return listing_count < DEMO_LISTING_COUNT or marker_listing is None


def reset_database(db):
    db.query(models.Favorite).delete()
    db.query(models.Review).delete()
    db.query(models.Booking).delete()
    db.query(models.Listing).delete()
    db.query(models.User).delete()
    db.commit()


def seed_database(db=None):
    close_db = db is None
    if db is None:
        db = SessionLocal()

    reset_database(db)

    users = [
        models.User(
            email="olivia.host@example.com",
            name="Olivia Bennett",
            password="password123",
            is_host=True,
        ),
        models.User(
            email="marcus.host@example.com",
            name="Marcus Rivera",
            password="password123",
            is_host=True,
        ),
        models.User(
            email="naomi.host@example.com",
            name="Naomi Patel",
            password="password123",
            is_host=True,
        ),
        models.User(
            email="guest@example.com",
            name="Guest Traveler",
            password="password123",
            is_host=False,
        ),
        models.User(
            email="mia.guest@example.com",
            name="Mia Thompson",
            password="password123",
            is_host=False,
        ),
        models.User(
            email="leo.guest@example.com",
            name="Leo Anderson",
            password="password123",
            is_host=False,
        ),
    ]

    db.add_all(users)
    db.commit()

    users_by_email = {user.email: user for user in users}

    listings_data = [
        {
            "host": "olivia.host@example.com",
            "title": "Oceanfront bungalow with private deck",
            "description": "Wake up to Atlantic sunrise views from a breezy bungalow steps from the sand. The home has a chef-ready kitchen, shaded outdoor dining, and a quiet primary suite for slow beach mornings.",
            "location": "142 Ocean Drive",
            "city": "Miami",
            "country": "USA",
            "price_per_night": 286.00,
            "bedrooms": 2,
            "beds": 3,
            "bathrooms": 2,
            "max_guests": 5,
            "amenities": "Beach access, WiFi, Air conditioning, Full kitchen, Patio, Outdoor shower, Free parking",
            "image_url": "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "host": "marcus.host@example.com",
            "title": "Designer loft near SoHo",
            "description": "A polished loft with exposed brick, oversized windows, and an easy walk to galleries, restaurants, and subway lines. Perfect for a city weekend or a longer remote-work stay.",
            "location": "68 Crosby Street",
            "city": "New York",
            "country": "USA",
            "price_per_night": 245.00,
            "bedrooms": 1,
            "beds": 1,
            "bathrooms": 1,
            "max_guests": 2,
            "amenities": "Fast WiFi, Dedicated workspace, Elevator, Espresso machine, Smart TV, Washer and dryer",
            "image_url": "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "host": "naomi.host@example.com",
            "title": "A-frame cabin with mountain views",
            "description": "A cozy alpine retreat with floor-to-ceiling windows, a wood-burning fireplace, and trail access nearby. Spend the evening on the deck under a wide open sky.",
            "location": "27 Pine Ridge Road",
            "city": "Aspen",
            "country": "USA",
            "price_per_night": 318.00,
            "bedrooms": 3,
            "beds": 4,
            "bathrooms": 2,
            "max_guests": 6,
            "amenities": "Mountain view, Fireplace, Hot tub, Full kitchen, Ski storage, WiFi, Free parking",
            "image_url": "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "host": "olivia.host@example.com",
            "title": "Spanish villa with pool and canyon patio",
            "description": "A sunny Los Angeles villa with arched doorways, a heated pool, outdoor lounge areas, and leafy canyon views. Built for relaxed dinners and long afternoons outside.",
            "location": "904 Laurel Canyon Boulevard",
            "city": "Los Angeles",
            "country": "USA",
            "price_per_night": 520.00,
            "bedrooms": 4,
            "beds": 5,
            "bathrooms": 3,
            "max_guests": 8,
            "amenities": "Private pool, Outdoor kitchen, WiFi, Air conditioning, Movie projector, Free parking",
            "image_url": "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "host": "marcus.host@example.com",
            "title": "Bright Mission District studio",
            "description": "A compact, sunlit studio with thoughtful storage, a queen bed, and a walkable location near cafes, parks, and transit. A comfortable base for exploring San Francisco.",
            "location": "315 Valencia Street",
            "city": "San Francisco",
            "country": "USA",
            "price_per_night": 162.00,
            "bedrooms": 1,
            "beds": 1,
            "bathrooms": 1,
            "max_guests": 2,
            "amenities": "WiFi, Kitchenette, Desk, Heating, Smart lock, Paid street parking",
            "image_url": "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "host": "naomi.host@example.com",
            "title": "Historic brownstone garden apartment",
            "description": "A warm garden-level apartment in a restored brownstone with original details, modern finishes, and a private patio for morning coffee.",
            "location": "44 Commonwealth Avenue",
            "city": "Boston",
            "country": "USA",
            "price_per_night": 228.00,
            "bedrooms": 2,
            "beds": 2,
            "bathrooms": 1,
            "max_guests": 4,
            "amenities": "Private patio, WiFi, Full kitchen, Heating, Washer and dryer, Crib available",
            "image_url": "https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "host": "olivia.host@example.com",
            "title": "Lakefront cottage with kayaks",
            "description": "A peaceful cottage on Lake Travis with a screened porch, private dock access, and two kayaks included. The kitchen and living room open straight toward the water.",
            "location": "810 Shoreline Way",
            "city": "Austin",
            "country": "USA",
            "price_per_night": 214.00,
            "bedrooms": 2,
            "beds": 3,
            "bathrooms": 2,
            "max_guests": 5,
            "amenities": "Lake access, Kayaks, Screened porch, Grill, WiFi, Full kitchen, Free parking",
            "image_url": "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "host": "marcus.host@example.com",
            "title": "Downtown penthouse with skyline terrace",
            "description": "A high-floor apartment with panoramic skyline views, a furnished terrace, and a sleek open kitchen. Restaurants, theaters, and riverwalk paths are all nearby.",
            "location": "200 North State Street",
            "city": "Chicago",
            "country": "USA",
            "price_per_night": 305.00,
            "bedrooms": 2,
            "beds": 2,
            "bathrooms": 2,
            "max_guests": 4,
            "amenities": "Skyline view, Terrace, Gym access, Fast WiFi, Full kitchen, Doorman, Garage parking",
            "image_url": "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "host": "naomi.host@example.com",
            "title": "Desert casita with plunge pool",
            "description": "A private casita surrounded by desert landscaping, with a plunge pool, fire pit, and shaded dining area. Designed for quiet mornings and golden-hour evenings.",
            "location": "19 Sonoran Trail",
            "city": "Scottsdale",
            "country": "USA",
            "price_per_night": 276.00,
            "bedrooms": 2,
            "beds": 2,
            "bathrooms": 2,
            "max_guests": 4,
            "amenities": "Plunge pool, Fire pit, Desert view, Air conditioning, WiFi, Kitchen, Free parking",
            "image_url": "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "host": "olivia.host@example.com",
            "title": "Coastal cottage near Cannon Beach",
            "description": "A relaxed coastal hideaway with cedar interiors, a fireplace, and an easy walk to tide pools and coffee. Great for couples, friends, or a small family escape.",
            "location": "73 Hemlock Lane",
            "city": "Cannon Beach",
            "country": "USA",
            "price_per_night": 198.00,
            "bedrooms": 2,
            "beds": 2,
            "bathrooms": 1,
            "max_guests": 4,
            "amenities": "Walk to beach, Fireplace, WiFi, Full kitchen, Board games, Pet friendly, Free parking",
            "image_url": "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80",
        },
    ]

    listings = []
    for data in listings_data:
        host = users_by_email[data.pop("host")]
        listing = models.Listing(**data, host_id=host.id, rating=0.0)
        listings.append(listing)

    db.add_all(listings)
    db.commit()

    listings_by_title = {listing.title: listing for listing in listings}
    today = datetime.now().replace(hour=15, minute=0, second=0, microsecond=0)

    bookings_data = [
        ("Oceanfront bungalow with private deck", "guest@example.com", 12, 16, 4),
        ("Designer loft near SoHo", "mia.guest@example.com", 21, 24, 2),
        ("A-frame cabin with mountain views", "leo.guest@example.com", 35, 40, 5),
        ("Spanish villa with pool and canyon patio", "guest@example.com", 50, 54, 6),
    ]

    bookings = []
    for title, guest_email, check_in_offset, check_out_offset, guests in bookings_data:
        listing = listings_by_title[title]
        check_in = today + timedelta(days=check_in_offset)
        check_out = today + timedelta(days=check_out_offset)
        nights = (check_out - check_in).days
        bookings.append(
            models.Booking(
                listing_id=listing.id,
                guest_id=users_by_email[guest_email].id,
                check_in=check_in,
                check_out=check_out,
                total_price=listing.price_per_night * nights,
                guests=guests,
                status="confirmed",
            )
        )

    db.add_all(bookings)
    db.commit()

    reviews_data = [
        ("Oceanfront bungalow with private deck", "guest@example.com", 5, "The deck was the best part of our trip. Everything felt clean, calm, and close to the beach."),
        ("Oceanfront bungalow with private deck", "mia.guest@example.com", 5, "Beautiful light in the mornings and a very responsive host. We would come back."),
        ("Designer loft near SoHo", "leo.guest@example.com", 4, "Stylish space in a great neighborhood. It was easy to get everywhere from here."),
        ("A-frame cabin with mountain views", "guest@example.com", 5, "Quiet, warm, and surrounded by trees. The hot tub after hiking was perfect."),
        ("Spanish villa with pool and canyon patio", "mia.guest@example.com", 5, "The pool and outdoor kitchen made the whole stay feel special."),
        ("Bright Mission District studio", "leo.guest@example.com", 4, "Small but smartly designed, with great food and coffee a few blocks away."),
        ("Historic brownstone garden apartment", "guest@example.com", 5, "Charming home with a lovely patio and a very comfortable bed."),
        ("Lakefront cottage with kayaks", "mia.guest@example.com", 5, "The kayaks were such a nice touch. Sunset from the porch was incredible."),
        ("Downtown penthouse with skyline terrace", "leo.guest@example.com", 4, "Great views and a very convenient downtown location."),
        ("Desert casita with plunge pool", "guest@example.com", 5, "Private, peaceful, and beautifully styled. The fire pit was our favorite spot."),
        ("Coastal cottage near Cannon Beach", "mia.guest@example.com", 4, "Cozy cottage with an easy walk to the beach. Great for a weekend away."),
    ]

    reviews = []
    for title, user_email, rating, comment in reviews_data:
        reviews.append(
            models.Review(
                listing_id=listings_by_title[title].id,
                user_id=users_by_email[user_email].id,
                rating=rating,
                comment=comment,
            )
        )

    db.add_all(reviews)
    db.commit()

    for listing in listings:
        listing_reviews = [review for review in reviews if review.listing_id == listing.id]
        if listing_reviews:
            listing.rating = round(
                sum(review.rating for review in listing_reviews) / len(listing_reviews),
                2,
            )

    favorites_data = [
        ("guest@example.com", "Designer loft near SoHo"),
        ("guest@example.com", "Desert casita with plunge pool"),
        ("mia.guest@example.com", "Oceanfront bungalow with private deck"),
        ("mia.guest@example.com", "Coastal cottage near Cannon Beach"),
        ("leo.guest@example.com", "A-frame cabin with mountain views"),
        ("leo.guest@example.com", "Downtown penthouse with skyline terrace"),
    ]

    favorites = [
        models.Favorite(
            user_id=users_by_email[user_email].id,
            listing_id=listings_by_title[title].id,
        )
        for user_email, title in favorites_data
    ]

    db.add_all(favorites)
    db.commit()

    print(
        f"Database seeded successfully: {len(users)} users, "
        f"{len(listings)} listings, {len(bookings)} bookings, "
        f"{len(reviews)} reviews, {len(favorites)} favorites."
    )

    if close_db:
        db.close()


if __name__ == "__main__":
    seed_database()
