import { Suspense } from "react";
import { connection } from "next/server";

import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import CategoryList from "@/components/CategoryList";
import MarketplaceFilters from "@/components/MarketplaceFilters";
import ProductGrid from "@/components/ProductGrid";

import connectDB from "@/lib/db";
import Listing from "@/model/Listing";
import {
  buildListingFilter,
  getListingSortOption,
  sortByRelevance,
  type ListingQueryParams,
} from "@/lib/listings";


async function HomeContent({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    category?: string;
    condition?: string;
    listingType?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
  }>;
}) {
  await connection();

  const {
    search = "",
    category = "All",
    condition = "All",
    listingType = "All",
    minPrice = "",
    maxPrice = "",
    sort = "newest",
  } = await searchParams;

  const products = await getProducts({
    search,
    category,
    condition,
    listingType,
    minPrice,
    maxPrice,
    sort,
  });

  const hasFilters =
    Boolean(search) ||
    category !== "All" ||
    condition !== "All" ||
    listingType !== "All" ||
    Boolean(minPrice) ||
    Boolean(maxPrice);

  return (
    <>
      <Hero search={search} />

      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-[#202522]">
            {hasFilters ? "Filtered Products" : "Recently Added Products"}
          </h2>
          <span className="text-sm text-gray-500">
            {products.length} {products.length === 1 ? "item" : "items"}
          </span>
        </div>

        <MarketplaceFilters />

        <ProductGrid products={products} />
      </section>
    </>
  );
}


async function getProducts(params: ListingQueryParams) {
  try {
    await connectDB();

    const filter = buildListingFilter(params);
    const sortOption = getListingSortOption(params.sort);

    let products = await Listing.find(filter)
      .sort(sortOption)
      .lean();

    if (params.sort === "relevance" && params.search) {
      products = sortByRelevance(products, params.search);
    }

    return JSON.parse(JSON.stringify(products));

  } catch (error) {
    console.error("Product fetching error:", error);
    return [];
  }
}

export default function Home({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    category?: string;
    condition?: string;
    listingType?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
  }>;
}) {
  return (
    <>
      <Navbar />

      <main>
        <Suspense fallback={<div>Loading categories...</div>}>
          <CategoryList />
        </Suspense>

        <Suspense fallback={<div>Loading products...</div>}>
          <HomeContent searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}
