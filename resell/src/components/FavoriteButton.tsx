
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type FavoriteButtonProps = {
  listingId: string;
};

export default function FavoriteButton({
  listingId,
}: FavoriteButtonProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isFavorite, setIsFavorite] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [checkedAuth, setCheckedAuth] = useState(false);

  useEffect(() => {
    async function checkUserAndFavorite() {
      try {
        const meRes = await fetch("/api/auth/me", { cache: "no-store" });
        const meData = await meRes.json();
        const email = meData?.data?.email || null;
        setUserEmail(email);

        if (email) {
          const favRes = await fetch(
            `/api/favorites?userEmail=${encodeURIComponent(email)}`,
            { cache: "no-store" }
          );
          const favData = await favRes.json();
          if (favRes.ok && Array.isArray(favData.data)) {
            const exists = favData.data.some(
              (f: any) =>
                f.listingId?._id === listingId || f.listingId === listingId
            );
            setIsFavorite(exists);
          }
        }
      } catch {
        // Ignore network errors on initial check
      } finally {
        setCheckedAuth(true);
      }
    }
    checkUserAndFavorite();
  }, [listingId]);

  async function handleFavorite() {
    if (loading || !userEmail) return;

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/favorites", {
        method: isFavorite ? "DELETE" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          listingId,
          userEmail,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update favorite");
      }

      const nextState = !isFavorite;
      setIsFavorite(nextState);
      setMessage(nextState ? "Added to favorites!" : "Removed from favorites.");
    } catch (error) {
      console.error("Favorite error:", error);
      setMessage(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  if (checkedAuth && !userEmail) {
    return (
      <div className="mt-6">
        <Link
          href="/login"
          className="block text-center w-full border border-[#315C50] text-[#315C50] py-3 rounded-lg font-medium hover:bg-[#315C50] hover:text-white transition"
        >
          Sign in to Save to Favorites
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <button
        onClick={handleFavorite}
        disabled={loading || !checkedAuth}
        className={`w-full border py-3 rounded-lg font-medium transition disabled:opacity-50 ${
          isFavorite
            ? "bg-[#315C50] text-white border-[#315C50] hover:bg-[#26483F]"
            : "border-[#315C50] text-[#315C50] hover:bg-[#315C50] hover:text-white"
        }`}
      >
        {loading
          ? "Updating..."
          : isFavorite
          ? "♥ Saved in Favorites (Click to Remove)"
          : "♡ Add to Favorites"}
      </button>

      {message && (
        <p className="text-sm mt-2 text-center text-[#315C50]">
          {message}
        </p>
      )}
    </div>
  );
}
