import Image from "next/image";
import { PropertyType } from "./PropertyList";
import { useRouter } from "next/navigation";
import FavoriteButton from "../FavoriteButton";
import { getUserId } from "@/app/lib/actions";
import { useEffect, useState } from "react";

interface PropertyProps {
  property: PropertyType;
}

const PropertyListItem: React.FC<PropertyProps> = ({
  property,
}) => {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserId = async () => {
      const id = await getUserId();
      setUserId(id);
    };
    fetchUserId();
  }, []);

  return (
    <div
      className="cursor-pointer group"
      onClick={() => router.push(`/properties/${property.id}`)}
    >
      <div className="relative overflow-hidden aspect-square rounded-xl">
        <Image
            fill
            src={property.image_url}
            sizes="(max-width: 768px) 768px, (max-width: 1200px): 768px, 768px"
            className="object-cover transition h-full w-full group-hover:scale-105"
            alt={property.title}
        />
        <FavoriteButton listingId={property.id} userId={userId} />
      </div>

      <div className="mt-3">
        <div className="flex justify-between items-start">
          <p className="text-base font-semibold text-gray-900">{property.city}, {property.country}</p>
          {property.rating > 0 && (
            <p className="text-sm flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="font-semibold">{property.rating.toFixed(2)}</span>
            </p>
          )}
        </div>
        <p className="text-sm text-gray-500 mt-1 line-clamp-1">{property.title}</p>
        <p className="text-sm text-gray-500 mt-1">{property.bedrooms} bedrooms · {property.beds} beds</p>
        <p className="text-base font-semibold mt-2">
          ${property.price_per_night} <span className="font-normal text-gray-500">night</span>
        </p>
      </div>
    </div>
  );
};

export default PropertyListItem;
