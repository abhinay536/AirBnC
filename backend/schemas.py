from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional


class UserBase(BaseModel):
    email: str
    name: str
    is_host: bool = False


class UserCreate(UserBase):
    password: str


class User(UserBase):
    id: int

    class Config:
        from_attributes = True


class LoginRequest(BaseModel):
    email: str
    password: str


class RegisterRequest(BaseModel):
    email: str
    password1: str
    password2: str
    name: Optional[str] = None


class AuthUser(BaseModel):
    pk: int
    id: int
    email: str
    name: str
    is_host: bool


class AuthResponse(BaseModel):
    access: str
    refresh: str
    user: AuthUser


class ListingBase(BaseModel):
    title: str
    description: str
    location: str
    city: str
    country: str
    price_per_night: float
    bedrooms: int
    beds: int
    bathrooms: int
    max_guests: int
    amenities: str
    image_url: str


class ListingCreate(ListingBase):
    pass


class Listing(ListingBase):
    id: int
    host_id: int
    rating: float
    created_at: datetime

    class Config:
        from_attributes = True


class BookingBase(BaseModel):
    listing_id: int
    check_in: datetime
    check_out: datetime
    guests: int


class BookingCreate(BookingBase):
    pass


class Booking(BookingBase):
    id: int
    guest_id: int
    total_price: float
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class ReviewBase(BaseModel):
    listing_id: int
    rating: int
    comment: str


class ReviewCreate(ReviewBase):
    pass


class Review(ReviewBase):
    id: int
    user_id: int
    created_at: datetime
    user: UserBase

    class Config:
        from_attributes = True

class FavoriteBase(BaseModel):
    listing_id: int

class FavoriteCreate(FavoriteBase):
    pass

class Favorite(FavoriteBase):
    id: int
    user_id: int
    created_at: datetime
    listing: Listing

    class Config:
        from_attributes = True
