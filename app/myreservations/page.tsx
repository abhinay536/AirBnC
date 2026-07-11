"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import apiService from "@/app/services/apiService";
import { getUserId } from "@/app/lib/actions";
import LeaveReviewModal from "../components/modals/LeaveReviewModal";

type Booking = {
    id: number;
    listing_id: number;
    check_in: string;
    check_out: string;
    total_price: number;
    guests: number;
    status: string;
    listing?: {
        id: number;
        title: string;
        image_url: string;
        city: string;
        country: string;
    };
};

const MyReservationsPage = () => {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState<string | null>(null);
    const [reviewListingId, setReviewListingId] = useState<number | null>(null);
    const router = useRouter();

    useEffect(() => {
        const loadUserId = async () => {
            const id = await getUserId();
            setUserId(id);
        };
        loadUserId();
    }, []);

    useEffect(() => {
        if (userId) {
            fetchBookings();
        }
    }, [userId]);

    const fetchBookings = async () => {
        try {
            const data = await apiService.get(`/api/users/${userId}/bookings`);
            const bookingsWithListings = await Promise.all(
                data.map(async (booking: Booking) => {
                    const listing = await apiService.get(`/api/listings/${booking.listing_id}`);
                    return { ...booking, listing };
                })
            );
            setBookings(bookingsWithListings);
        } catch (error) {
            console.error('Failed to fetch bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    const calculateNights = (checkIn: string, checkOut: string) => {
        const start = new Date(checkIn);
        const end = new Date(checkOut);
        const diffTime = Math.abs(end.getTime() - start.getTime());
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: '2-digit',
            day: '2-digit',
            year: 'numeric'
        });
    };

    if (loading) {
        return (
            <main className="max-w-[1500px] mx-auto px-6 pb-6">
                <h1 className="my-6 text-2xl">My Reservations</h1>
                <div className="text-center py-8">Loading reservations...</div>
            </main>
        );
    }

    if (!userId) {
        return (
            <main className="max-w-[1500px] mx-auto px-6 pb-6">
                <h1 className="my-6 text-2xl">My Reservations</h1>
                <div className="text-center py-8">Please log in to view your reservations.</div>
            </main>
        );
    }

    return (
        <main className="max-w-[1500px] mx-auto px-6 pb-6">
            <h1 className="my-6 text-2xl">My Reservations</h1>

            {bookings.length === 0 ? (
                <div className="text-center py-8">No reservations found.</div>
            ) : (
                <div className="space-y-4">
                    {bookings.map((booking) => (
                        <div key={booking.id} className="p-5 grid grid-cols-1 md:grid-cols-4 gap-4 shadow-md border border-gray-300 rounded-xl">
                            <div className="col-span-1">
                                <div className="relative overflow-hidden aspect-square rounded-xl">
                                    <Image
                                        fill
                                        src={booking.listing?.image_url || '/placeholder.jpg'}
                                        className="hover:scale-110 object-cover transition h-full w-full"
                                        alt={booking.listing?.title || 'Property'}
                                    />
                                </div>
                            </div>

                            <div className="col-span-1 md:col-span-3">
                                <h2 className="mb-4 text-xl">{booking.listing?.title || 'Property'}</h2>

                                <p className="mb-2"><strong>Location:</strong> {booking.listing?.city}, {booking.listing?.country}</p>
                                <p className="mb-2"><strong>Check in:</strong> {formatDate(booking.check_in)}</p>
                                <p className="mb-2"><strong>Check out:</strong> {formatDate(booking.check_out)}</p>

                                <p className="mb-2"><strong>Guests:</strong> {booking.guests}</p>
                                <p className="mb-2"><strong>Nights:</strong> {calculateNights(booking.check_in, booking.check_out)}</p>
                                <p className="mb-2"><strong>Total price:</strong> ${booking.total_price.toFixed(2)}</p>

                                <div className="mt-6 flex flex-wrap gap-4">
                                    <div 
                                        onClick={() => router.push(`/properties/${booking.listing_id}`)}
                                        className="inline-block cursor-pointer py-3 px-6 bg-airbnb text-white rounded-xl hover:bg-airbnb-dark transition"
                                    >
                                        Go to Property
                                    </div>
                                    <div 
                                        onClick={() => setReviewListingId(booking.listing_id)}
                                        className="inline-block cursor-pointer py-3 px-6 bg-white border border-airbnb text-airbnb rounded-xl hover:bg-gray-50 transition"
                                    >
                                        Leave Review
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            
            <LeaveReviewModal 
                isOpen={reviewListingId !== null} 
                close={() => setReviewListingId(null)} 
                listingId={reviewListingId} 
                userId={userId} 
            />
        </main>
    );
};

export default MyReservationsPage;
