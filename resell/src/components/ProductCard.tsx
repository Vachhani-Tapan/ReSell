import Link from "next/link";

type ProductCardProps = {
  id: string;
  title: string;
  price: number;
  category: string;
  condition: string;
  listingType: string;
  image: string;
  status?: string;
};

export default function ProductCard({
  id,
  title,
  price,
  category,
  condition,
  listingType,
  image,
  status = "Available",
}: ProductCardProps) {
  const displayPrice =
    listingType === "Free"
      ? "Free"
      : listingType === "Exchange" && price === 0
      ? "Exchange"
      : price === 0
      ? "Free"
      : `₹${price}`;

  return (
    <Link href={`/listing/${id}`}>
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition">

      {/* Product Image */}
      <div className="relative h-48 bg-gray-100">
        <img
          src={image || "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500"}
          alt={title}
          className="w-full h-full object-cover"
        />

        {status !== "Available" && (
          <span
            className={`absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full ${
              status === "Reserved"
                ? "bg-amber-100 text-amber-800"
                : "bg-gray-800 text-white"
            }`}
          >
            {status}
          </span>
        )}
      </div>

      {/* Product Details */}
      <div className="p-4">

        <div className="flex items-center justify-between mb-3">
          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
            {category}
          </span>

          <span className="text-xs text-[#315C50] font-medium">
            {listingType}
          </span>
        </div>

        <h3 className="font-semibold text-gray-800 truncate">
          {title}
        </h3>

        <p className="text-lg font-bold text-[#315C50] mt-2">
          {displayPrice}
        </p>

        <p className="text-sm text-gray-500 mt-1">
          Condition: {condition}
        </p>

      </div>
    </div>
    </Link>
  );
}
