import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";

import Navbar from "@/components/Navbar";
import ProductGrid from "@/components/ProductGrid";
import connectDB from "@/lib/db";
import User from "@/model/User";
import Listing from "@/model/Listing";

async function getSellerData(rawEmail: string) {
  try {
    await connectDB();
    const email = decodeURIComponent(rawEmail).trim().toLowerCase();

    const [user, listings] = await Promise.all([
      User.findOne({ email }).select("-passwordHash").lean(),
      Listing.find({ sellerEmail: email }).sort({ createdAt: -1 }).lean(),
    ]);

    if (!user && listings.length === 0) {
      return null;
    }

    const serializedUser = user ? JSON.parse(JSON.stringify(user)) : null;
    const serializedListings = JSON.parse(JSON.stringify(listings));

    return {
      email,
      name: serializedUser?.name || serializedListings[0]?.sellerName || email,
      campusLocation: serializedUser?.campusLocation || "",
      contactPreferences: serializedUser?.contactPreferences || "Email",
      phone: serializedUser?.phone || "",
      bio: serializedUser?.bio || "",
      joinedAt: serializedUser?.createdAt || null,
      listings: serializedListings,
    };
  } catch (error) {
    console.error("Seller profile fetch error:", error);
    return null;
  }
}

async function SellerProfileContent({
  params,
}: {
  params: Promise<{ email: string }>;
}) {
  await connection();
  const { email } = await params;

  const seller = await getSellerData(email);
  if (!seller) {
    notFound();
  }

  const activeListings = seller.listings.filter(
    (item: any) => item.status !== "Sold" && item.isActive !== false
  );
  const pastListings = seller.listings.filter(
    (item: any) => item.status === "Sold" || item.isActive === false
  );

  return (
    <>
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10">
        <Link href="/" className="text-[#315C50] hover:underline">
          ← Back to Explore
        </Link>

        {/* Seller Header Card */}
        <section className="mt-6 bg-white border border-gray-200 rounded-xl p-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-[#202522]">
                {seller.name}
              </h1>
              <p className="text-gray-600 mt-1">{seller.email}</p>

              {seller.bio && (
                <p className="text-gray-700 mt-4 max-w-2xl leading-relaxed">
                  {seller.bio}
                </p>
              )}

              <div className="flex flex-wrap gap-3 mt-5">
                <span className="text-xs bg-emerald-50 text-[#315C50] border border-emerald-200 px-3 py-1.5 rounded-full font-medium">
                  Preferred Contact: {seller.contactPreferences}
                </span>

                {seller.campusLocation && (
                  <span className="text-xs bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full">
                    Campus: {seller.campusLocation}
                  </span>
                )}

                {seller.phone && (
                  <span className="text-xs bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full">
                    Phone: {seller.phone}
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-6 bg-[#F7F8F5] px-6 py-4 rounded-xl border border-gray-200">
              <div className="text-center">
                <p className="text-2xl font-bold text-[#315C50]">
                  {activeListings.length}
                </p>
                <p className="text-xs text-gray-600">Active</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-700">
                  {pastListings.length}
                </p>
                <p className="text-xs text-gray-600">Past / Sold</p>
              </div>
            </div>
          </div>
        </section>

        {/* Active Listings */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-[#202522] mb-6">
            Active Listings ({activeListings.length})
          </h2>
          <ProductGrid
            products={activeListings}
            emptyMessage="This seller has no active listings right now."
          />
        </section>

        {/* Listing History */}
        <section className="mt-14 border-t pt-10">
          <h2 className="text-2xl font-bold text-[#202522] mb-6">
            Listing History ({pastListings.length})
          </h2>
          <ProductGrid
            products={pastListings}
            emptyMessage="No past or sold listings yet."
          />
        </section>
      </main>
    </>
  );
}

export default function SellerProfilePage({
  params,
}: {
  params: Promise<{ email: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-6 py-10">
          Loading seller profile...
        </div>
      }
    >
      <SellerProfileContent params={params} />
    </Suspense>
  );
}
