"use client";

import { useEffect, useState } from "react";
import PropertyListItem from "./PropertyListItem";
import apiService from "@/app/services/apiService";
import { PropertyType } from "./PropertyList";

interface FavoriteListProps {
    userId: string;
}

const FavoriteList: React.FC<FavoriteListProps> = ({ userId }) => {
    const [properties, setProperties] = useState<PropertyType[]>([]);
    const [loading, setLoading] = useState(true);

    const getFavorites = async () => {
        setLoading(true);
        try {
            const favorites = await apiService.get(`/api/users/${userId}/favorites`);
            // favorites is an array of { id, user_id, listing_id, listing: PropertyType }
            const tmpProperties = favorites.map((fav: any) => fav.listing);
            setProperties(tmpProperties);
        } catch (error) {
            console.error('Failed to fetch favorites:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getFavorites();
    }, [userId]);

    if (loading) {
        return <div className="text-center py-8 col-span-full">Loading favorites...</div>;
    }

    return (
        <div className="contents">
            {properties.length > 0 ? properties.map((property) => (
                <PropertyListItem
                    key={property.id}
                    property={property} 
                />
            )) : <div className="col-span-full text-center py-8">You have no favorites yet.</div>}
        </div>
    );
};

export default FavoriteList;
