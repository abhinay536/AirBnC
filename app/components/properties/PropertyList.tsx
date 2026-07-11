"use client";

import { useEffect, useState } from "react";
import PropertyListItem from "./PropertyListItem";
import apiService from "@/app/services/apiService";
import { useSearchParams } from "next/navigation";

export type PropertyType = {
    id: number;
    title: string;
    image_url: string;
    price_per_night: number;
    city: string;
    country: string;
    rating: number;
    bedrooms: number;
    beds: number;
}

const PropertyList = () => {
    const searchParams = useSearchParams();
    const [properties, setProperties] = useState<PropertyType[]>([]);
    const [loading, setLoading] = useState(true);

    const getProperties = async () => {
        setLoading(true);
        try {
            const queryParams = new URLSearchParams();
            if (searchParams) {
                const city = searchParams.get('city');
                const guests = searchParams.get('guests');
                const checkIn = searchParams.get('checkIn');
                const checkOut = searchParams.get('checkOut');
                
                if (city) queryParams.append('city', city);
                if (guests) queryParams.append('guests', guests);
                if (checkIn) queryParams.append('check_in', checkIn);
                if (checkOut) queryParams.append('check_out', checkOut);
            }
            
            let url = '/api/listings/';
            const queryString = queryParams.toString();
            if (queryString) {
                url += `?${queryString}`;
            }

            const tmpProperties = await apiService.get(url);
            setProperties(tmpProperties);
        } catch (error) {
            console.error('Failed to fetch properties:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getProperties();
    }, [searchParams]);

    if (loading) {
        return <div className="text-center py-8">Loading properties...</div>;
    }

    return (
        <div className="contents">
            {properties.length > 0 ? properties.map((property) => (
                <PropertyListItem
                    key={property.id}
                    property={property} 
                />
            )) : <div className="col-span-full text-center py-8">No properties found.</div>}
        </div>
    );
};

export default PropertyList;
