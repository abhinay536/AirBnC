from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models
from datetime import datetime, timedelta

models.Base.metadata.create_all(bind=engine)

db = SessionLocal()

def seed_database():
    users = [
        models.User(
            email="john@example.com",
            name="John Smith",
            password="hashed_password",
            is_host=True
        ),
        models.User(
            email="jane@example.com",
            name="Jane Doe",
            password="hashed_password",
            is_host=True
        ),
        models.User(
            email="guest@example.com",
            name="Guest User",
            password="hashed_password",
            is_host=False
        )
    ]
    
    for user in users:
        db.add(user)
    db.commit()
    
    listings = [
        models.Listing(
            title="Modern Beach House",
            description="Stunning modern beach house with panoramic ocean views. Perfect for families or groups looking for a relaxing getaway.",
            location="123 Ocean Drive",
            city="Miami",
            country="USA",
            price_per_night=350.00,
            bedrooms=3,
            beds=4,
            bathrooms=2,
            max_guests=6,
            amenities="WiFi, Pool, Kitchen, Parking, Air Conditioning",
            image_url="/beach_1.jpg",
            host_id=1,
            rating=4.8
        ),
        models.Listing(
            title="Cozy Downtown Apartment",
            description="Charming apartment in the heart of downtown. Walking distance to restaurants, shops, and entertainment.",
            location="456 Main Street",
            city="New York",
            country="USA",
            price_per_night=180.00,
            bedrooms=1,
            beds=1,
            bathrooms=1,
            max_guests=2,
            amenities="WiFi, Kitchen, Air Conditioning, TV",
            image_url="/profile_pic_1.jpg",
            host_id=2,
            rating=4.5
        ),
        models.Listing(
            title="Mountain Retreat Cabin",
            description="Peaceful cabin nestled in the mountains. Great for hiking, skiing, or just enjoying nature.",
            location="789 Mountain Road",
            city="Aspen",
            country="USA",
            price_per_night=275.00,
            bedrooms=2,
            beds=3,
            bathrooms=1,
            max_guests=4,
            amenities="WiFi, Fireplace, Kitchen, Parking, Heating",
            image_url="/icn_category_beach.jpeg",
            host_id=1,
            rating=4.9
        ),
        models.Listing(
            title="Luxury Villa with Pool",
            description="Exclusive villa with private pool and stunning views. Perfect for a luxurious vacation.",
            location="321 Luxury Lane",
            city="Los Angeles",
            country="USA",
            price_per_night=550.00,
            bedrooms=5,
            beds=6,
            bathrooms=4,
            max_guests=10,
            amenities="WiFi, Pool, Kitchen, Parking, Air Conditioning, Gym",
            image_url="/logo.png",
            host_id=2,
            rating=4.7
        ),
        models.Listing(
            title="Charming Studio",
            description="Compact and stylish studio perfect for solo travelers or couples.",
            location="555 Studio Avenue",
            city="San Francisco",
            country="USA",
            price_per_night=120.00,
            bedrooms=1,
            beds=1,
            bathrooms=1,
            max_guests=2,
            amenities="WiFi, Kitchen, Air Conditioning",
            image_url="/beach_1.jpg",
            host_id=1,
            rating=4.3
        ),
        models.Listing(
            title="Historic Townhouse",
            description="Beautifully restored historic townhouse with original features and modern amenities.",
            location="777 Heritage Street",
            city="Boston",
            country="USA",
            price_per_night=220.00,
            bedrooms=2,
            beds=2,
            bathrooms=2,
            max_guests=4,
            amenities="WiFi, Kitchen, Parking, Heating, TV",
            image_url="/profile_pic_1.jpg",
            host_id=2,
            rating=4.6
        )
    ]
    
    for listing in listings:
        db.add(listing)
    db.commit()
    
    check_in = datetime.now() + timedelta(days=10)
    check_out = datetime.now() + timedelta(days=15)
    
    bookings = [
        models.Booking(
            listing_id=1,
            guest_id=3,
            check_in=check_in,
            check_out=check_out,
            total_price=1750.00,
            guests=4,
            status="confirmed"
        )
    ]
    
    for booking in bookings:
        db.add(booking)
    db.commit()
    
    reviews = [
        models.Review(
            listing_id=1,
            user_id=3,
            rating=5,
            comment="Amazing place! The view was incredible and the host was very responsive."
        ),
        models.Review(
            listing_id=2,
            user_id=1,
            rating=4,
            comment="Great location and clean apartment. Would stay again."
        )
    ]
    
    for review in reviews:
        db.add(review)
    db.commit()
    
    print("Database seeded successfully!")

if __name__ == "__main__":
    seed_database()
    db.close()
