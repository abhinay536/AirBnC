'use client';

import { useEffect, useState } from "react";
import apiService from "@/app/services/apiService";
import Image from "next/image";

interface ReviewType {
    id: number;
    rating: number;
    comment: string;
    created_at: string;
    user: {
        name: string;
    }
}

interface ReviewSectionProps {
    listingId: number;
    rating: number;
}

const ReviewSection: React.FC<ReviewSectionProps> = ({ listingId, rating }) => {
    const [reviews, setReviews] = useState<ReviewType[]>([]);
    
    useEffect(() => {
        const fetchReviews = async () => {
            const data = await apiService.get(`/api/listings/${listingId}/reviews`);
            setReviews(data);
        };
        fetchReviews();
    }, [listingId]);

    return (
        <div className="mt-8">
            <h3 className="text-2xl font-semibold mb-6 flex items-center gap-2">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                {rating > 0 ? rating.toFixed(2) : "No rating"} · {reviews.length} review{reviews.length !== 1 && 's'}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {reviews.map(review => (
                    <div key={review.id}>
                        <div className="flex items-center gap-4 mb-4">
                            <Image
                                src="/profile_pic_1.jpg"
                                width={50}
                                height={50}
                                className="rounded-full"
                                alt="Reviewer"
                            />
                            <div>
                                <p className="font-semibold">{review.user?.name || "User"}</p>
                                <p className="text-gray-500 text-sm">
                                    {new Date(review.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                                </p>
                            </div>
                        </div>
                        <p className="text-gray-700">{review.comment}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ReviewSection;
