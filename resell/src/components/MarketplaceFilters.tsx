"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const CONDITIONS = ["All", "New", "Like New", "Good", "Fair"];
const LISTING_TYPES = ["All", "For Sale", "Free", "Exchange"];
const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "relevance", label: "Relevance" },
];

export default function MarketplaceFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const condition = searchParams.get("condition") || "All";
  const listingType = searchParams.get("listingType") || "All";
  const sort = searchParams.get("sort") || "newest";
  const urlMinPrice = searchParams.get("minPrice") || "";
  const urlMaxPrice = searchParams.get("maxPrice") || "";

  const [minPrice, setMinPrice] = useState(urlMinPrice);
  const [maxPrice, setMaxPrice] = useState(urlMaxPrice);

  useEffect(() => {
    setMinPrice(urlMinPrice);
    setMaxPrice(urlMaxPrice);
  }, [urlMinPrice, urlMaxPrice]);

  function updateParams(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(updates)) {
      if (!value || value === "All" || (key === "sort" && value === "newest")) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }

    const query = params.toString();
    router.push(query ? `/?${query}` : "/");
  }

  function handlePriceApply(e: React.FormEvent) {
    e.preventDefault();
    updateParams({ minPrice: minPrice.trim(), maxPrice: maxPrice.trim() });
  }

  function handleClearAll() {
    setMinPrice("");
    setMaxPrice("");
    router.push("/");
  }

  const hasActiveFilters =
    Boolean(searchParams.get("search")) ||
    Boolean(searchParams.get("category")) ||
    condition !== "All" ||
    listingType !== "All" ||
    Boolean(urlMinPrice) ||
    Boolean(urlMaxPrice) ||
    sort !== "newest";

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 mb-8">
      <div className="flex flex-wrap items-end gap-4">
        {/* Condition */}
        <div className="flex flex-col gap-1 min-w-[140px]">
          <label className="text-xs font-medium text-gray-500">
            Condition
          </label>
          <select
            value={condition}
            onChange={(e) => updateParams({ condition: e.target.value })}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#315C50]"
          >
            {CONDITIONS.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All Conditions" : c}
              </option>
            ))}
          </select>
        </div>

        {/* Listing Type */}
        <div className="flex flex-col gap-1 min-w-[140px]">
          <label className="text-xs font-medium text-gray-500">
            Listing Type
          </label>
          <select
            value={listingType}
            onChange={(e) => updateParams({ listingType: e.target.value })}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#315C50]"
          >
            {LISTING_TYPES.map((t) => (
              <option key={t} value={t}>
                {t === "All" ? "All Types" : t}
              </option>
            ))}
          </select>
        </div>

        {/* Price Range */}
        <form onSubmit={handlePriceApply} className="flex items-end gap-2">
          <div className="flex flex-col gap-1 w-24">
            <label className="text-xs font-medium text-gray-500">
              Min (₹)
            </label>
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#315C50]"
            />
          </div>

          <span className="pb-2 text-gray-400">–</span>

          <div className="flex flex-col gap-1 w-24">
            <label className="text-xs font-medium text-gray-500">
              Max (₹)
            </label>
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Any"
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#315C50]"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg border border-[#315C50] px-3 py-2 text-sm font-medium text-[#315C50] hover:bg-[#315C50] hover:text-white transition"
          >
            Apply
          </button>
        </form>

        {/* Sort */}
        <div className="flex flex-col gap-1 min-w-[170px] sm:ml-auto">
          <label className="text-xs font-medium text-gray-500">
            Sort By
          </label>
          <select
            value={sort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#315C50]"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Clear All */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearAll}
            className="rounded-lg px-3 py-2 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 transition"
          >
            Clear Filters
          </button>
        )}
      </div>
    </div>
  );
}
