
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import FavoritesClient, { type FavoriteRecord } from "@/components/FavoritesClient";
import connectDB from "@/lib/db";
import Favorite from "@/model/Favorite";
import { getCurrentUser } from "@/lib/auth";

async function getFavorites(userEmail: string): Promise<FavoriteRecord[]> {
  try {
    await connectDB();
    const favorites = await Favorite.find({ userEmail })
      .populate("listingId")
      .sort({ createdAt: -1 })
      .lean();

    return JSON.parse(JSON.stringify(favorites));
  } catch (error) {
    console.error("Error fetching favorites:", error);
    return [];
  }
}

async function FavoritesContent() {
  await connection();
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
        <h2 className="text-xl font-semibold text-[#202522]">
          Sign in to view your saved favorites
        </h2>
        <p className="text-gray-600 mt-2 mb-6">
          Save listings you are interested in and track their availability.
        </p>
        <Link
          href="/login"
          className="inline-block bg-[#315C50] text-white px-6 py-2.5 rounded-lg font-medium hover:bg-[#26483F]"
        >
          Sign In / Register
        </Link>
      </div>
    );
  }

  const favorites = await getFavorites(user.email);

  return (
    <FavoritesClient
      initialFavorites={favorites}
      userEmail={user.email}
    />
  );
}

export default function FavoritesPage() {
  return (
    <>
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12">
        <Link
          href="/"
          className="text-[#315C50] hover:underline"
        >
          ← Back to Explore
        </Link>

        <div className="mt-6 mb-8">
          <h1 className="text-3xl font-bold text-[#202522]">
            My Favorites
          </h1>

          <p className="text-gray-600 mt-2">
            Products you have saved for later.
          </p>
        </div>

        <Suspense fallback={<div>Loading favorites...</div>}>
          <FavoritesContent />
        </Suspense>
      </main>
    </>
  );
}
