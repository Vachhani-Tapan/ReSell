
import Link from "next/link";
import Navbar from "@/components/Navbar";
import ImageGallery from "@/components/ImageGallery";
import ProductGrid from "@/components/ProductGrid";
import EnquiryForm from "@/components/EnquiryForm";
import connectDB from "@/lib/db";
import Listing from "@/model/Listing";
import { notFound } from "next/navigation";
import FavoriteButton from "@/components/FavoriteButton";
import { connection } from "next/server";
import { Suspense } from "react";

// Fetch product from MongoDB
async function getProduct(id: string) {
    try {
        await connectDB();

        const product = await Listing.findById(id).lean();

        if (!product) {
            return null;
        }

        return JSON.parse(JSON.stringify(product));

    } catch (error) {
        console.error("Error fetching product:", error);
        return null;
    }
}

// Fetch similar listings in the same category
async function getSimilarListings(id: string, category: string) {
    try {
        await connectDB();

        const similar = await Listing.find({
            _id: { $ne: id },
            category,
            status: { $ne: "Sold" },
            isActive: { $ne: false },
        })
            .sort({ createdAt: -1 })
            .limit(4)
            .lean();

        return JSON.parse(JSON.stringify(similar));
    } catch (error) {
        console.error("Error fetching similar listings:", error);
        return [];
    }
}

// Async component for product details
async function ProductDetailsContent({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    // Render dynamic content at request time
    await connection();

    const { id } = await params;

    const product = await getProduct(id);

    if (!product) {
        notFound();
    }

    const similarListings = await getSimilarListings(product._id, product.category);

    const status = product.status || "Available";
    const statusBadgeClass =
        status === "Available"
            ? "bg-emerald-100 text-emerald-800"
            : status === "Reserved"
            ? "bg-amber-100 text-amber-800"
            : "bg-gray-200 text-gray-800";

    const displayPrice =
        product.listingType === "Free"
            ? "Free"
            : product.listingType === "Exchange" && product.price === 0
            ? "Exchange"
            : product.price === 0
            ? "Free"
            : `₹${product.price}`;

    return (
        <>
            <Navbar />

            <main className="max-w-7xl mx-auto px-6 py-10">

                <Link
                    href="/"
                    className="text-[#315C50] hover:underline"
                >
                    ← Back to Explore
                </Link>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mt-8">

                    {/* Product Image Gallery */}
                    <ImageGallery images={product.images} title={product.title} />

                    {/* Product Information */}
                    <div>

                        <p className="text-sm text-[#315C50] font-medium">
                            {product.category}
                        </p>

                        <h1 className="text-3xl font-bold mt-2">
                            {product.title}
                        </h1>

                        <p className="text-2xl font-bold mt-5 text-[#315C50]">
                            {displayPrice}
                        </p>

                        <div className="flex flex-wrap gap-3 mt-5">

                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusBadgeClass}`}>
                                {status}
                            </span>

                            <span className="bg-gray-100 px-3 py-1 rounded-full text-sm">
                                {product.condition}
                            </span>

                            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                                {product.listingType}
                            </span>

                        </div>

                        <h2 className="text-xl font-semibold mt-8">
                            Description
                        </h2>

                        <p className="text-gray-600 mt-2 leading-7">
                            {product.description}
                        </p>

                        <FavoriteButton listingId={product._id} />

                        <EnquiryForm
                            listingId={product._id}
                            sellerEmail={product.sellerEmail}
                            listingStatus={status}
                            listingType={product.listingType}
                        />

                        {/* Seller Information */}
                        <div className="border-t mt-8 pt-6">

                            <h2 className="font-semibold text-lg">
                                Seller Information
                            </h2>

                            <p className="text-gray-600 mt-2">
                                Name:{" "}
                                <Link
                                    href={`/seller/${encodeURIComponent(product.sellerEmail)}`}
                                    className="text-[#315C50] font-medium hover:underline"
                                >
                                    {product.sellerName}
                                </Link>
                            </p>

                            <p className="text-gray-600 mt-1">
                                Email: {product.sellerEmail}
                            </p>

                            {product.location && (
                                <p className="text-gray-600 mt-1">
                                    Campus Location: {product.location}
                                </p>
                            )}

                            <Link
                                href={`/seller/${encodeURIComponent(product.sellerEmail)}`}
                                className="inline-block mt-3 text-sm text-[#315C50] font-medium hover:underline"
                            >
                                View Seller Profile & Listings →
                            </Link>

                        </div>

                    </div>
                </div>

                {/* Similar Listings */}
                <section className="mt-16 border-t pt-10">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-[#202522]">
                            Similar Listings
                        </h2>
                        <Link
                            href={`/?category=${encodeURIComponent(product.category)}`}
                            className="text-sm text-[#315C50] hover:underline"
                        >
                            View all in {product.category} →
                        </Link>
                    </div>

                    <ProductGrid
                        products={similarListings}
                        emptyMessage={`No other active listings in ${product.category} right now.`}
                    />
                </section>
            </main>
        </>
    );
}

// Main page component
export default function ProductDetails({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    return (
        <Suspense
            fallback={
                <div className="max-w-7xl mx-auto px-6 py-10">
                    Loading product details...
                </div>
            }
        >
            <ProductDetailsContent params={params} />
        </Suspense>
    );
}
