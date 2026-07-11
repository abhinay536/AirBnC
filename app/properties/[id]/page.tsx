import Image from "next/image";
import ReservationSidebar from "@/app/components/properties/ReservationSidebar";
import ReviewSection from "@/app/components/properties/ReviewSection";
import apiService from "@/app/services/apiService";
import { getUserId } from "@/app/lib/actions";

const PropertyDetailPage = async ({ params }: { params: { id: string } }) => {
  const property = await apiService.get(`/api/listings/${params.id}`);
  const userId = await getUserId();

  return (
    <main className="max-w-[1500px] mx-auto px-6 pb-6">
      <div className="w-full h-[64vh] mb-4 overflow-hidden rounded-xl relative">
        <Image
          fill
          src={property.image_url}
          className="object-cover w-full h-full"
          alt={property.title}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="py-6 pr-6 col-span-3">
          <h1 className="mb-4 text-4xl">{property.title}</h1>

          <span className="mb-6 block text-lg text-gray-600">
            {property.max_guests} guests - {property.bedrooms} bedrooms - {property.bathrooms} bathrooms
          </span>

          <hr />

          <div className="py-6 flex items-center space-x-4">
            <Image
              src="/profile_pic_1.jpg"
              width={50}
              height={50}
              className="rounded-full"
              alt="Host"
            />
            <p>
              <strong>Host</strong> in {property.city}
            </p>
          </div>

          <hr />

          <p className="mt-6 text-lg">{property.description}</p>

          <hr className="mt-6" />

          <div className="mt-6">
            <h3 className="text-xl font-semibold mb-4">Amenities</h3>
            <p className="text-gray-600">{property.amenities}</p>
          </div>

          <hr className="mt-6" />

          <div className="mt-6">
            <h3 className="text-xl font-semibold mb-4">Location</h3>
            <p className="text-gray-600">{property.location}, {property.city}, {property.country}</p>
          </div>

          <hr className="mt-6" />
          
          <ReviewSection listingId={property.id} rating={property.rating} />
        </div>

        <ReservationSidebar property={property} userId={userId} />
      </div>
    </main>
  );
};

export default PropertyDetailPage;
