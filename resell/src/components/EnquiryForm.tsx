"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type EnquiryFormProps = {
  listingId: string;
  sellerEmail: string;
  listingStatus: string;
  listingType: string;
};

export default function EnquiryForm({
  listingId,
  sellerEmail,
  listingStatus,
  listingType,
}: EnquiryFormProps) {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [checkedAuth, setCheckedAuth] = useState(false);

  const [message, setMessage] = useState("");
  const [offerPrice, setOfferPrice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const result = await res.json();
        setUserEmail(result?.data?.email || null);
      } catch {
        // Ignore
      } finally {
        setCheckedAuth(true);
      }
    }
    loadUser();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId,
          message,
          offerPrice: offerPrice.trim() ? Number(offerPrice) : null,
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to send enquiry");
      }

      setSubmitted(true);
      setMessage("");
      setOfferPrice("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  if (listingStatus === "Sold") {
    return (
      <div className="mt-8 border border-gray-200 bg-gray-50 rounded-xl p-5 text-sm text-gray-600">
        This item has been marked as <strong>Sold</strong> and is no longer accepting enquiries.
      </div>
    );
  }

  if (!checkedAuth) {
    return null;
  }

  if (!userEmail) {
    return (
      <div className="mt-8 border border-gray-200 bg-[#F7F8F5] rounded-xl p-5">
        <h3 className="font-semibold text-[#202522]">
          Interested in this item?
        </h3>
        <p className="text-sm text-gray-600 mt-1 mb-4">
          Sign in to message the seller, submit an offer, and get notified when they respond.
        </p>
        <Link
          href="/login"
          className="inline-block bg-[#315C50] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#26483F]"
        >
          Sign In to Send Enquiry
        </Link>
      </div>
    );
  }

  if (userEmail.toLowerCase() === sellerEmail.toLowerCase()) {
    return (
      <div className="mt-8 border border-emerald-200 bg-emerald-50 rounded-xl p-5 text-sm text-[#315C50]">
        This is your listing.{" "}
        <Link href="/dashboard" className="font-semibold underline">
          Manage enquiries in your Dashboard →
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 border border-gray-200 bg-[#F7F8F5] rounded-xl p-6">
      <h3 className="text-lg font-semibold text-[#202522]">
        Contact Seller / Make an Offer
      </h3>
      <p className="text-xs text-gray-500 mt-1 mb-4">
        Sending as {userEmail}
      </p>

      {submitted ? (
        <div className="bg-white border border-emerald-200 rounded-lg p-4 text-sm text-[#315C50]">
          <p className="font-medium">Enquiry sent! The seller will review your message.</p>
          <div className="mt-3 flex gap-4">
            <Link href="/dashboard" className="font-semibold underline">
              Track in Dashboard →
            </Link>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="text-gray-600 hover:underline"
            >
              Send another message
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Message *
            </label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask about availability, pickup location, or item details..."
              className="w-full border border-gray-300 bg-white rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#315C50]"
            />
          </div>

          {listingType !== "Free" && (
            <div>
              <label className="block text-sm font-medium mb-1">
                Offer Price (₹) <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <input
                type="number"
                min="0"
                value={offerPrice}
                onChange={(e) => setOfferPrice(e.target.value)}
                placeholder="Leave blank if asking price is fine"
                className="w-full border border-gray-300 bg-white rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#315C50]"
              />
            </div>
          )}

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#315C50] text-white py-2.5 rounded-lg text-sm font-medium hover:bg-[#26483F] disabled:opacity-50"
          >
            {submitting ? "Sending..." : "Send Enquiry"}
          </button>
        </form>
      )}
    </div>
  );
}
