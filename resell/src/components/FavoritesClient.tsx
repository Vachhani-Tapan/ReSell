"use client";

import { useState } from "react";
import Link from "next/link";

type PopulatedListing = {
  _id: string;
  title: string;
  price: number;
  category: string;
  condition: string;
  listingType: string;
  status: "Available" | "Reserved" | "Sold";
  isActive?: boolean;
  images?: string[];
};

export type FavoriteRecord = {
  _id: string;
  listingId: PopulatedListing | null;
  createdAt: string;
};

type FavoritesClientProps = {
  initialFavorites: FavoriteRecord[];
  userEmail: string;
};

export default function FavoritesClient({
  initialFavorites,
  userEmail,
}: FavoritesClientProps) {
  const [favorites, setFavorites] = useState<FavoriteRecord[]>(initialFavorites);
  const [removingId, setRemovingId] = useState<string | null>(null);

  async function removeFavorite(fav: FavoriteRecord) {
    setRemovingId(fav._id);
    try {
      const res = await fetch("/api/favorites", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userEmail,
          favoriteId: fav._id,
          listingId: fav.listingId?._id,
        }),
      });
      if (res.ok) {
        setFavorites((prev) => prev.filter((item) => item._id !== fav._id));
      }
    } finally {
      setRemovingId(null);
    }
  }

  if (favorites.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
        <p className="text-gray-600 text-lg font-medium">
          You haven&apos;t saved any favorites yet.
        </p>
        <p className="text-gray-400 text-sm mt-2 mb-6">
          Browse the marketplace and click &ldquo;Add to Favorites&rdquo; on items you like.
        </p>
        <Link
          href="/"
          className="inline-block bg-[#315C50] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#26483F]"
        >
          Explore Listings
        </Link>
      </div>
    );
  }

  const availableFavorites = favorites.filter(
    (f) =>
      f.listingId &&
      f.listingId.isActive !== false &&
      f.listingId.status === "Available"
  );

  const unavailableFavorites = favorites.filter(
    (f) =>
      !f.listingId ||
      f.listingId.isActive === false ||
      f.listingId.status !== "Available"
  );

  function getUnavailableReason(listing: PopulatedListing | null): {
    label: string;
    badgeClass: string;
  } {
    if (!listing) {
      return {
        label: "Removed by Seller",
        badgeClass: "bg-red-100 text-red-700",
      };
    }
    if (listing.isActive === false) {
      return {
        label: "Deactivated",
        badgeClass: "bg-gray-200 text-gray-700",
      };
    }
    if (listing.status === "Reserved") {
      return {
        label: "Reserved",
        badgeClass: "bg-amber-100 text-amber-800",
      };
    }
    return {
      label: "Sold",
      badgeClass: "bg-gray-800 text-white",
    };
  }

  return (
    <div className="space-y-12">
      {/* Available Saved Items */}
      <section>
        <h2 className="text-xl font-bold text-[#202522] mb-5">
          Available Saved Items ({availableFavorites.length})
        </h2>

        {availableFavorites.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-500 text-sm">
            None of your saved items are currently available.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {availableFavorites.map((fav) => {
              const item = fav.listingId!;
              const priceLabel =
                item.listingType === "Free"
                  ? "Free"
                  : item.listingType === "Exchange" && item.price === 0
                  ? "Exchange"
                  : item.price === 0
                  ? "Free"
                  : `₹${item.price}`;

              return (
                <div
                  key={fav._id}
                  className="bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  <Link href={`/listing/${item._id}`} className="block">
                    <div className="h-48 bg-gray-100">
                      <img
                        src={
                          item.images?.[0] ||
                          "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500"
                        }
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          {item.category}
                        </span>
                        <span className="text-xs text-[#315C50] font-medium">
                          {item.listingType}
                        </span>
                      </div>
                      <h3 className="font-semibold text-gray-800 truncate">
                        {item.title}
                      </h3>
                      <p className="text-lg font-bold text-[#315C50] mt-2">
                        {priceLabel}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        Condition: {item.condition}
                      </p>
                    </div>
                  </Link>

                  <div className="px-4 pb-4">
                    <button
                      type="button"
                      disabled={removingId === fav._id}
                      onClick={() => removeFavorite(fav)}
                      className="w-full border border-red-200 text-red-600 py-2 rounded-lg text-xs font-medium hover:bg-red-50 disabled:opacity-50"
                    >
                      {removingId === fav._id ? "Removing..." : "Remove"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Unavailable / Reserved / Sold Saved Items */}
      {unavailableFavorites.length > 0 && (
        <section className="border-t pt-10">
          <h2 className="text-xl font-bold text-[#202522] mb-2">
            Reserved or No Longer Available ({unavailableFavorites.length})
          </h2>
          <p className="text-sm text-gray-500 mb-5">
            These saved listings have been reserved, sold, deactivated, or removed by the seller.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {unavailableFavorites.map((fav) => {
              const item = fav.listingId;
              const { label, badgeClass } = getUnavailableReason(item);

              return (
                <div
                  key={fav._id}
                  className="bg-white border border-gray-200 rounded-xl overflow-hidden opacity-85 flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-40 bg-gray-100">
                      <img
                        src={
                          item?.images?.[0] ||
                          "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500"
                        }
                        alt={item?.title || "Unavailable listing"}
                        className="w-full h-full object-cover grayscale"
                      />
                      <span
                        className={`absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full ${badgeClass}`}
                      >
                        {label}
                      </span>
                    </div>

                    <div className="p-4">
                      <h3 className="font-semibold text-gray-700 truncate">
                        {item ? item.title : "Listing no longer exists"}
                      </h3>
                      {item ? (
                        <p className="text-sm text-gray-500 mt-1">
                          {item.listingType === "Free" || item.price === 0
                            ? item.listingType
                            : `₹${item.price}`}{" "}
                          · {item.category}
                        </p>
                      ) : (
                        <p className="text-xs text-gray-400 mt-1">
                          This item was deleted by the seller.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-4 pb-4 flex gap-2">
                    {item && (
                      <Link
                        href={`/listing/${item._id}`}
                        className="flex-1 text-center border border-gray-300 text-gray-700 py-2 rounded-lg text-xs font-medium hover:bg-gray-50"
                      >
                        View
                      </Link>
                    )}
                    <button
                      type="button"
                      disabled={removingId === fav._id}
                      onClick={() => removeFavorite(fav)}
                      className="flex-1 border border-red-200 text-red-600 py-2 rounded-lg text-xs font-medium hover:bg-red-50 disabled:opacity-50"
                    >
                      {removingId === fav._id ? "Removing..." : "Remove"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
