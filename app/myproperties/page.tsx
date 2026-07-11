"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import apiService from "@/app/services/apiService";
import { getUserId } from "@/app/lib/actions";

type Listing = {
    id: number;
    title: string;
    image_url: string;
    price_per_night: number;
    city: string;
    country: string;
    rating: number;
    bedrooms: number;
    max_guests: number;
};

const MyPropertiesPage = () => {
    const [listings, setListings] = useState<Listing[]>([]);
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState<string | null>(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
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
            fetchListings();
        }
    }, [userId]);

    const fetchListings = async () => {
        try {
            const data = await apiService.get(`/api/users/${userId}/listings`);
            setListings(data);
        } catch (error) {
            console.error('Failed to fetch listings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (listingId: number) => {
        if (!confirm('Are you sure you want to delete this listing?')) return;

        try {
            await apiService.delete(`/api/listings/${listingId}`);
            setListings(listings.filter(listing => listing.id !== listingId));
        } catch (error) {
            console.error('Failed to delete listing:', error);
        }
    };

    if (loading) {
        return (
            <main className="max-w-[1500px] mx-auto px-6 pb-6">
                <h1 className="my-6 text-2xl">My Properties</h1>
                <div className="text-center py-8">Loading properties...</div>
            </main>
        );
    }

    if (!userId) {
        return (
            <main className="max-w-[1500px] mx-auto px-6 pb-6">
                <h1 className="my-6 text-2xl">My Properties</h1>
                <div className="text-center py-8">Please log in to view your properties.</div>
            </main>
        );
    }

    return (
        <main className="max-w-[1500px] mx-auto px-6 pb-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl">My Properties</h1>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="py-3 px-6 bg-airbnb text-white rounded-xl hover:bg-airbnb-dark transition"
                >
                    Create New Listing
                </button>
            </div>

            {listings.length === 0 ? (
                <div className="text-center py-8">
                    <p className="mb-4">You don't have any properties yet.</p>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="py-3 px-6 bg-airbnb text-white rounded-xl hover:bg-airbnb-dark transition"
                    >
                        Create Your First Listing
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {listings.map((listing) => (
                        <div key={listing.id} className="border border-gray-300 rounded-xl overflow-hidden shadow-md">
                            <div className="relative overflow-hidden aspect-square">
                                <Image
                                    fill
                                    src={listing.image_url}
                                    className="hover:scale-110 object-cover transition h-full w-full"
                                    alt={listing.title}
                                />
                            </div>

                            <div className="p-4">
                                <h3 className="text-lg font-bold mb-2">{listing.title}</h3>
                                <p className="text-sm text-gray-600 mb-2">{listing.city}, {listing.country}</p>
                                <p className="text-sm mb-2"><strong>${listing.price_per_night}</strong> per night</p>
                                <p className="text-sm text-gray-600 mb-4">
                                    {listing.bedrooms} bedrooms · {listing.max_guests} guests
                                </p>

                                <div className="flex gap-2">
                                    <button
                                        onClick={() => router.push(`/properties/${listing.id}`)}
                                        className="flex-1 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
                                    >
                                        View
                                    </button>
                                    <button
                                        onClick={() => handleDelete(listing.id)}
                                        className="py-2 px-4 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showCreateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                        <h2 className="text-2xl font-bold mb-4">Create New Listing</h2>
                        <CreateListingForm
                            onCancel={() => setShowCreateModal(false)}
                            onSuccess={() => {
                                setShowCreateModal(false);
                                fetchListings();
                            }}
                            userId={userId}
                        />
                    </div>
                </div>
            )}
        </main>
    );
};

function CreateListingForm({ onCancel, onSuccess, userId }: { onCancel: () => void, onSuccess: () => void, userId: string }) {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        location: '',
        city: '',
        country: '',
        price_per_night: '',
        bedrooms: '',
        beds: '',
        bathrooms: '',
        max_guests: '',
        amenities: '',
        image_url: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const listingData = {
                ...formData,
                price_per_night: parseFloat(formData.price_per_night),
                bedrooms: parseInt(formData.bedrooms),
                beds: parseInt(formData.beds),
                bathrooms: parseInt(formData.bathrooms),
                max_guests: parseInt(formData.max_guests)
            };

            await apiService.post(`/api/listings/?host_id=${userId}`, listingData);
            onSuccess();
        } catch (error) {
            setError('Failed to create listing. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-bold mb-1">Title</label>
                <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full p-2 border rounded-lg"
                />
            </div>

            <div>
                <label className="block text-sm font-bold mb-1">Description</label>
                <textarea
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full p-2 border rounded-lg"
                    rows={4}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-bold mb-1">City</label>
                    <input
                        type="text"
                        required
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="w-full p-2 border rounded-lg"
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1">Country</label>
                    <input
                        type="text"
                        required
                        value={formData.country}
                        onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                        className="w-full p-2 border rounded-lg"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-bold mb-1">Location (Address)</label>
                <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full p-2 border rounded-lg"
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-bold mb-1">Price per night ($)</label>
                    <input
                        type="number"
                        required
                        min="0"
                        step="0.01"
                        value={formData.price_per_night}
                        onChange={(e) => setFormData({ ...formData, price_per_night: e.target.value })}
                        className="w-full p-2 border rounded-lg"
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1">Max guests</label>
                    <input
                        type="number"
                        required
                        min="1"
                        value={formData.max_guests}
                        onChange={(e) => setFormData({ ...formData, max_guests: e.target.value })}
                        className="w-full p-2 border rounded-lg"
                    />
                </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
                <div>
                    <label className="block text-sm font-bold mb-1">Bedrooms</label>
                    <input
                        type="number"
                        required
                        min="1"
                        value={formData.bedrooms}
                        onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                        className="w-full p-2 border rounded-lg"
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1">Beds</label>
                    <input
                        type="number"
                        required
                        min="1"
                        value={formData.beds}
                        onChange={(e) => setFormData({ ...formData, beds: e.target.value })}
                        className="w-full p-2 border rounded-lg"
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1">Bathrooms</label>
                    <input
                        type="number"
                        required
                        min="1"
                        value={formData.bathrooms}
                        onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                        className="w-full p-2 border rounded-lg"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-bold mb-1">Amenities (comma separated)</label>
                <input
                    type="text"
                    required
                    value={formData.amenities}
                    onChange={(e) => setFormData({ ...formData, amenities: e.target.value })}
                    className="w-full p-2 border rounded-lg"
                    placeholder="WiFi, Pool, Kitchen, Parking"
                />
            </div>

            <div>
                <label className="block text-sm font-bold mb-1">Image URL</label>
                <input
                    type="url"
                    required
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    className="w-full p-2 border rounded-lg"
                    placeholder="https://example.com/image.jpg"
                />
            </div>

            {error && (
                <div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm">
                    {error}
                </div>
            )}

            <div className="flex gap-4 pt-4">
                <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 py-3 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-3 bg-airbnb text-white rounded-lg hover:bg-airbnb-dark transition disabled:bg-gray-400"
                >
                    {loading ? 'Creating...' : 'Create Listing'}
                </button>
            </div>
        </form>
    );
}

export default MyPropertiesPage;
