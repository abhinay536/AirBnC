'use client';

import Modal from "./Modal";
import { useState } from "react";
import apiService from "@/app/services/apiService";
import toast from "react-hot-toast";

interface LeaveReviewModalProps {
    isOpen: boolean;
    close: () => void;
    listingId: number | null;
    userId: string | null;
}

const LeaveReviewModal: React.FC<LeaveReviewModalProps> = ({ isOpen, close, listingId, userId }) => {
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(false);

    const submitReview = async () => {
        if (!listingId || !userId) return;
        
        setLoading(true);
        try {
            await apiService.post(
                `/api/reviews/?user_id=${encodeURIComponent(userId)}`,
                {
                    listing_id: listingId,
                    rating,
                    comment
                }
            );
            
            toast.success('Review submitted successfully!');
            close();
        } catch (error) {
            console.error('Failed to submit review', error);
            toast.error('Failed to submit review');
        } finally {
            setLoading(false);
        }
    };

    const content = (
        <>
            <h2 className="mb-6 text-2xl">Leave a Review</h2>

            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                    <select 
                        value={rating} 
                        onChange={(e) => setRating(parseInt(e.target.value))}
                        className="w-full p-3 border border-gray-300 rounded-xl"
                    >
                        <option value={5}>5 - Excellent</option>
                        <option value={4}>4 - Very Good</option>
                        <option value={3}>3 - Average</option>
                        <option value={2}>2 - Poor</option>
                        <option value={1}>1 - Terrible</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Comment</label>
                    <textarea 
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Share your experience..."
                        className="w-full p-3 border border-gray-300 rounded-xl h-32 resize-none"
                    />
                </div>

                <div 
                    onClick={loading ? undefined : submitReview}
                    className={`w-full py-4 text-center text-white rounded-xl transition cursor-pointer ${
                        loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-airbnb hover:bg-airbnb-dark'
                    }`}
                >
                    {loading ? 'Submitting...' : 'Submit Review'}
                </div>
            </div>
        </>
    );

    return (
        <Modal
            isOpen={isOpen}
            close={close}
            label="Leave a Review"
            content={content} 
        />
    )
}

export default LeaveReviewModal;
