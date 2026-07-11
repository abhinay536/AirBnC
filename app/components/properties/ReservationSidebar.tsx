'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import apiService from '@/app/services/apiService';
import useLoginModal from '@/app/hooks/useLoginModal';
import { DateRangePicker, RangeKeyDict, Range } from 'react-date-range';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';

export type Property = {
    id: number;
    max_guests: number;
    price_per_night: number;
}

interface ReservationSidebarProps {
    userId: string | null,
    property: Property
}

const ReservationSidebar: React.FC<ReservationSidebarProps> = ({
    property,
    userId
}) => {
    const router = useRouter();
    const loginModal = useLoginModal();

    const [dateRange, setDateRange] = useState<Range>({
        startDate: new Date(),
        endDate: new Date(),
        key: 'selection'
    });
    const [guests, setGuests] = useState<string>('1');
    const [totalPrice, setTotalPrice] = useState<number>(property.price_per_night);
    const [nights, setNights] = useState<number>(1);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');

    const guestsRange = Array.from({ length: property.max_guests }, (_, index) => index + 1);

    const calculatePrice = () => {
        if (dateRange.startDate && dateRange.endDate) {
            const diffTime = Math.abs(dateRange.endDate.getTime() - dateRange.startDate.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays > 0) {
                setNights(diffDays);
                const fee = (property.price_per_night * diffDays) * 0.05;
                setTotalPrice(property.price_per_night * diffDays + fee);
            } else {
                setNights(1);
                const fee = (property.price_per_night * 1) * 0.05;
                setTotalPrice(property.price_per_night * 1 + fee);
            }
        }
    };

    useEffect(() => {
        calculatePrice();
    }, [dateRange]);

    const handleSelect = (ranges: RangeKeyDict) => {
        setDateRange(ranges.selection);
    };

    const performBooking = async () => {
        setError('');
        
        if (!userId) {
            loginModal.open();
            return;
        }

        if (!dateRange.startDate || !dateRange.endDate) {
            setError('Please select check-in and check-out dates');
            return;
        }

        const startDate = dateRange.startDate;
        const endDate = dateRange.endDate;

        if (endDate <= startDate) {
            setError('Check-out date must be after check-in date');
            return;
        }

        setLoading(true);

        try {
            const bookingData = {
                listing_id: property.id,
                check_in: dateRange.startDate.toISOString(),
                check_out: dateRange.endDate.toISOString(),
                guests: parseInt(guests)
            };

            const response = await apiService.post(
                `/api/bookings/?guest_id=${encodeURIComponent(userId)}`,
                bookingData
            );
            
            if (response) {
                router.push('/myreservations');
            }
        } catch (error) {
            setError('Failed to create booking. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const fee = totalPrice - (property.price_per_night * nights);

    return (
        <aside className="mt-6 p-6 col-span-2 rounded-xl border border-gray-300 shadow-xl">
            <h2 className="mb-5 text-2xl">${property.price_per_night} per night</h2>

            <div className="mb-4 border border-gray-300 rounded-xl p-2 overflow-x-auto">
                <DateRangePicker
                    ranges={[dateRange]}
                    onChange={handleSelect}
                    minDate={new Date()}
                    rangeColors={['#ff385c']}
                    direction="vertical"
                />
            </div>

            <div className="mb-6 p-3 border border-gray-400 rounded-xl">
                <label className="mb-2 block font-bold text-xs">Guests</label>
                <select 
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="w-full text-sm"
                >
                    {guestsRange.map(number => (
                        <option key={number} value={number}>{number} guest{number > 1 ? 's' : ''}</option>
                    ))}
                </select>
            </div>

            {error && (
                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-xl text-sm">
                    {error}
                </div>
            )}

            <div 
                onClick={performBooking}
                className={`w-full mb-6 py-4 text-center text-white rounded-xl cursor-pointer transition ${
                    loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-airbnb hover:bg-airbnb-dark'
                }`}
            >
                {loading ? 'Processing...' : 'Reserve'}
            </div>

            <div className="mb-4 flex justify-between items-center">
                <p>${property.price_per_night} × {nights} night{nights > 1 ? 's' : ''}</p>
                <p>${(property.price_per_night * nights).toFixed(2)}</p>
            </div>

            <div className="mb-4 flex justify-between items-center">
                <p>Service fee</p>
                <p>${fee.toFixed(2)}</p>
            </div>

            <hr />

            <div className="mt-4 flex justify-between items-center font-bold text-lg">
                <p>Total</p>
                <p>${totalPrice.toFixed(2)}</p>
            </div>
        </aside>
    )
}

export default ReservationSidebar;
