from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone
from typing import List
import os
import secrets

import models
import schemas
from database import engine, SessionLocal
from seed import seed_database, should_seed_demo_data

models.Base.metadata.create_all(bind=engine)
app = FastAPI(title="AirBnC API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


def demo_seed_enabled():
    return os.getenv("DEMO_SEED_ON_START", "true").lower() in {"1", "true", "yes", "on"}


@app.on_event("startup")
def seed_demo_data_on_startup():
    if not demo_seed_enabled():
        return

    db = SessionLocal()
    try:
        if should_seed_demo_data(db):
            seed_database(db)
    finally:
        db.close()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.get("/")
def root():
    return {"message": "Airbnb Clone API"}


def auth_response(user: models.User):
    return {
        "access": secrets.token_urlsafe(32),
        "refresh": secrets.token_urlsafe(32),
        "user": {
            "pk": user.id,
            "id": user.id,
            "email": user.email,
            "name": user.name,
            "is_host": user.is_host,
        },
    }


def normalize_datetime(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value

    return value.astimezone(timezone.utc).replace(tzinfo=None)


@app.post("/api/auth/register/", response_model=schemas.AuthResponse)
def register_user(payload: schemas.RegisterRequest, db: Session = Depends(get_db)):
    if payload.password1 != payload.password2:
        raise HTTPException(status_code=400, detail={"password2": "Passwords do not match"})

    db_user = db.query(models.User).filter(models.User.email == payload.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail={"email": "Email already registered"})

    name = payload.name or payload.email.split("@")[0]
    new_user = models.User(
        email=payload.email,
        name=name,
        password=payload.password1,
        is_host=False,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return auth_response(new_user)


@app.post("/api/auth/login/", response_model=schemas.AuthResponse)
def login_user(payload: schemas.LoginRequest, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not db_user or db_user.password != payload.password:
        raise HTTPException(status_code=400, detail={"non_field_errors": ["Invalid email or password"]})

    return auth_response(db_user)


@app.post("/api/users/", response_model=schemas.User)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    new_user = models.User(**user.model_dump())
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


@app.get("/api/users/", response_model=List[schemas.User])
def get_users(db: Session = Depends(get_db)):
    return db.query(models.User).all()


@app.get("/api/users/{user_id}", response_model=schemas.User)
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@app.get("/api/listings/", response_model=List[schemas.Listing])
def get_listings(
    skip: int = 0,
    limit: int = 20,
    city: str = None,
    min_price: float = None,
    max_price: float = None,
    guests: int = None,
    check_in: str = None,
    check_out: str = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.Listing)
    
    if city:
        query = query.filter(models.Listing.city.ilike(f"%{city}%"))
    if min_price:
        query = query.filter(models.Listing.price_per_night >= min_price)
    if max_price:
        query = query.filter(models.Listing.price_per_night <= max_price)
    if guests:
        query = query.filter(models.Listing.max_guests >= guests)
        
    if check_in and check_out:
        try:
            ci_date = datetime.fromisoformat(check_in.replace('Z', '+00:00'))
            co_date = datetime.fromisoformat(check_out.replace('Z', '+00:00'))
            ci_date = normalize_datetime(ci_date)
            co_date = normalize_datetime(co_date)
            
            # Find listings that have overlapping bookings
            overlapping_bookings = db.query(models.Booking.listing_id).filter(
                models.Booking.status == "confirmed",
                models.Booking.check_in < co_date,
                models.Booking.check_out > ci_date
            ).subquery()
            
            query = query.filter(models.Listing.id.not_in(overlapping_bookings))
        except ValueError:
            pass
    
    return query.offset(skip).limit(limit).all()


@app.get("/api/listings/{listing_id}", response_model=schemas.Listing)
def get_listing(listing_id: int, db: Session = Depends(get_db)):
    listing = db.query(models.Listing).filter(models.Listing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    return listing


@app.post("/api/listings/", response_model=schemas.Listing)
def create_listing(listing: schemas.ListingCreate, host_id: int, db: Session = Depends(get_db)):
    db_listing = models.Listing(**listing.model_dump(), host_id=host_id)
    db.add(db_listing)
    db.commit()
    db.refresh(db_listing)
    return db_listing


@app.put("/api/listings/{listing_id}", response_model=schemas.Listing)
def update_listing(listing_id: int, listing: schemas.ListingCreate, db: Session = Depends(get_db)):
    db_listing = db.query(models.Listing).filter(models.Listing.id == listing_id).first()
    if not db_listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    
    for key, value in listing.model_dump().items():
        setattr(db_listing, key, value)
    
    db.commit()
    db.refresh(db_listing)
    return db_listing


@app.delete("/api/listings/{listing_id}")
def delete_listing(listing_id: int, db: Session = Depends(get_db)):
    db_listing = db.query(models.Listing).filter(models.Listing.id == listing_id).first()
    if not db_listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    
    db.delete(db_listing)
    db.commit()
    return {"message": "Listing deleted"}


@app.get("/api/listings/{listing_id}/bookings", response_model=List[schemas.Booking])
def get_listing_bookings(listing_id: int, db: Session = Depends(get_db)):
    return db.query(models.Booking).filter(models.Booking.listing_id == listing_id).all()


@app.post("/api/bookings/", response_model=schemas.Booking)
def create_booking(booking: schemas.BookingCreate, guest_id: int, db: Session = Depends(get_db)):
    listing = db.query(models.Listing).filter(models.Listing.id == booking.listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")

    check_in = normalize_datetime(booking.check_in)
    check_out = normalize_datetime(booking.check_out)
    
    existing_bookings = db.query(models.Booking).filter(
        models.Booking.listing_id == booking.listing_id,
        models.Booking.status == "confirmed"
    ).all()
    
    for existing in existing_bookings:
        if (check_in < existing.check_out and check_out > existing.check_in):
            raise HTTPException(status_code=400, detail="Dates already booked")
    
    nights = (check_out - check_in).days
    if nights <= 0:
        raise HTTPException(status_code=400, detail="Invalid date range")
    
    total_price = listing.price_per_night * nights
    booking_data = booking.model_dump()
    booking_data["check_in"] = check_in
    booking_data["check_out"] = check_out
    
    db_booking = models.Booking(
        **booking_data,
        guest_id=guest_id,
        total_price=total_price
    )
    db.add(db_booking)
    db.commit()
    db.refresh(db_booking)
    return db_booking


@app.get("/api/users/{user_id}/bookings", response_model=List[schemas.Booking])
def get_user_bookings(user_id: int, db: Session = Depends(get_db)):
    return db.query(models.Booking).filter(models.Booking.guest_id == user_id).all()


@app.get("/api/users/{user_id}/listings", response_model=List[schemas.Listing])
def get_user_listings(user_id: int, db: Session = Depends(get_db)):
    return db.query(models.Listing).filter(models.Listing.host_id == user_id).all()


@app.get("/api/listings/{listing_id}/reviews", response_model=List[schemas.Review])
def get_listing_reviews(listing_id: int, db: Session = Depends(get_db)):
    return db.query(models.Review).filter(models.Review.listing_id == listing_id).all()


@app.post("/api/reviews/", response_model=schemas.Review)
def create_review(review: schemas.ReviewCreate, user_id: int, db: Session = Depends(get_db)):
    db_review = models.Review(**review.model_dump(), user_id=user_id)
    db.add(db_review)
    db.commit()
    db.refresh(db_review)
    
    listing = db.query(models.Listing).filter(models.Listing.id == review.listing_id).first()
    reviews = db.query(models.Review).filter(models.Review.listing_id == review.listing_id).all()
    avg_rating = sum(r.rating for r in reviews) / len(reviews)
    listing.rating = avg_rating
    db.commit()
    return db_review

@app.get("/api/users/{user_id}/favorites", response_model=List[schemas.Favorite])
def get_user_favorites(user_id: int, db: Session = Depends(get_db)):
    return db.query(models.Favorite).filter(models.Favorite.user_id == user_id).all()


@app.post("/api/favorites/", response_model=schemas.Favorite)
def create_favorite(favorite: schemas.FavoriteCreate, user_id: int, db: Session = Depends(get_db)):
    db_fav = db.query(models.Favorite).filter(
        models.Favorite.user_id == user_id, 
        models.Favorite.listing_id == favorite.listing_id
    ).first()
    if db_fav:
        return db_fav
    
    new_fav = models.Favorite(user_id=user_id, listing_id=favorite.listing_id)
    db.add(new_fav)
    db.commit()
    db.refresh(new_fav)
    return new_fav


@app.delete("/api/users/{user_id}/favorites/{listing_id}")
def delete_favorite(user_id: int, listing_id: int, db: Session = Depends(get_db)):
    db_fav = db.query(models.Favorite).filter(
        models.Favorite.user_id == user_id, 
        models.Favorite.listing_id == listing_id
    ).first()
    if not db_fav:
        raise HTTPException(status_code=404, detail="Favorite not found")
    
    db.delete(db_fav)
    db.commit()
    return {"message": "Favorite deleted"}
