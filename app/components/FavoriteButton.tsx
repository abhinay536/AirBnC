'use client';

import { useState, useEffect } from "react";
import apiService from "@/app/services/apiService";
import useLoginModal from "@/app/hooks/useLoginModal";

interface FavoriteButtonProps {
    listingId: number;
    userId: string | null;
}

const FavoriteButton: React.FC<FavoriteButtonProps> = ({ listingId, userId }) => {
    const loginModal = useLoginModal();
    const [isFavorite, setIsFavorite] = useState(false);

    useEffect(() => {
        const checkFavorite = async () => {
            if (userId) {
                try {
                    const favorites = await apiService.get(`/api/users/${userId}/favorites`);
                    setIsFavorite(
                        favorites.some((fav: any) => fav.listing_id === listingId)
                    );
                } catch (error) {
                    console.error("Error checking favorite:", error);
                }
            }
        };

        checkFavorite();
    }, [listingId, userId]);

    const toggleFavorite = async (e: React.MouseEvent) => {
        e.stopPropagation();

        if (!userId) {
            loginModal.open();
            return;
        }

        try {
            if (isFavorite) {
                await apiService.delete(`/api/users/${userId}/favorites/${listingId}`);
                setIsFavorite(false);
            } else {
                await apiService.post(
                    `/api/favorites/?user_id=${encodeURIComponent(userId)}`,
                    { listing_id: listingId }
                );
                setIsFavorite(true);
            }
        } catch (error) {
            console.error("Error toggling favorite:", error);
        }
    };

    return (
        <button
            onClick={toggleFavorite}
            className="absolute top-3 right-3 p-2 rounded-full bg-white/80 hover:bg-white transition opacity-0 group-hover:opacity-100"
        >
            <svg
                className={`w-5 h-5 ${isFavorite ? 'text-airbnb fill-airbnb' : 'text-gray-700'}`}
                fill={isFavorite ? 'currentColor' : 'none'}
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={isFavorite ? 0 : 2}
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
            </svg>
        </button>
    );
};

export default FavoriteButton;
