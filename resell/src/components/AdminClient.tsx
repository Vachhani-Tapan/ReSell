"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type AdminListing = {
  _id: string;
  title: string;
  price: number;
  category: string;
  listingType: string;
  status: string;
  isActive?: boolean;
  images?: string[];
  sellerName: string;
  sellerEmail: string;
  createdAt: string;
};

export default function AdminClient() {
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState("");
  const [listings, setListings] = useState<AdminListing[]>([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  async function loadListings() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/listings", { cache: "no-store" });
      if (res.status === 401 || res.status === 403) {
        setForbidden(true);
        return;
      }
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to load listings");
      }
      setForbidden(false);
      setListings(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadListings();
  }, []);

  async function deleteOne(id: string) {
    if (!confirm("Permanently delete this listing?")) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/listings/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setListings((prev) => prev.filter((item) => item._id !== id));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function toggleActive(item: AdminListing) {
    setBusyId(item._id);
    try {
      const res = await fetch(`/api/admin/listings/${item._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: item.isActive === false }),
      });
      const result = await res.json();
      if (res.ok) {
        setListings((prev) =>
          prev.map((l) => (l._id === item._id ? { ...l, ...result.data } : l))
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  async function deleteAllWithoutImages() {
    const targets = listings.filter((l) => !l.images || l.images.length === 0);
    if (targets.length === 0) return;
    if (
      !confirm(
        `Delete all ${targets.length} listings that have no images? This cannot be undone.`
      )
    ) {
      return;
    }

    setBulkBusy(true);
    try {
      for (const item of targets) {
        await fetch(`/api/admin/listings/${item._id}`, { method: "DELETE" });
      }
      setListings((prev) =>
        prev.filter((l) => l.images && l.images.length > 0)
      );
    } finally {
      setBulkBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
        Loading admin moderation panel...
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-8 max-w-2xl mx-auto">
        <h2 className="text-xl font-bold text-[#202522]">
          Admin Access Required
        </h2>
        <p className="text-sm text-gray-600 mt-2">
          Only accounts with admin privileges can moderate and delete any user&apos;s listings.
        </p>
        <div className="mt-4 bg-[#F7F8F5] border border-gray-200 rounded-lg p-4 text-xs text-gray-700 space-y-2">
          <p className="font-semibold">How to grant yourself admin access:</p>
          <p>
            1. Add{" "}
            <code className="bg-white px-1.5 py-0.5 rounded border">
              ADMIN_EMAILS=your-email@gmail.com
            </code>{" "}
            to your <code className="bg-white px-1.5 py-0.5 rounded border">.env.local</code> file and restart the dev server, <strong>or</strong>
          </p>
          <p>
            2. In MongoDB (<code className="bg-white px-1.5 py-0.5 rounded border">test.users</code>), set{" "}
            <code className="bg-white px-1.5 py-0.5 rounded border">role: &quot;admin&quot;</code> on your user document.
          </p>
        </div>
        <div className="mt-6 flex gap-3">
          <Link
            href="/login"
            className="bg-[#315C50] text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-[#26483F]"
          >
            Sign In
          </Link>
          <Link
            href="/"
            className="border border-gray-300 text-gray-700 px-5 py-2 rounded-lg text-sm hover:bg-gray-50"
          >
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-700">
        {error}
      </div>
    );
  }

  const noImageCount = listings.filter(
    (l) => !l.images || l.images.length === 0
  ).length;

  const filtered = listings.filter((item) => {
    const matchesSearch =
      !search.trim() ||
      item.title.toLowerCase().includes(search.trim().toLowerCase()) ||
      item.sellerEmail.toLowerCase().includes(search.trim().toLowerCase());

    if (!matchesSearch) return false;
    if (filter === "All") return true;
    if (filter === "No Images") return !item.images || item.images.length === 0;
    if (filter === "Deactivated") return item.isActive === false;
    return item.isActive !== false && item.status === filter;
  });

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {["All", "No Images", "Available", "Reserved", "Sold", "Deactivated"].map(
            (f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                  filter === f
                    ? "bg-[#315C50] text-white border-[#315C50]"
                    : "bg-white text-gray-600 border-gray-200 hover:border-[#315C50]"
                }`}
              >
                {f}
                {f === "No Images" ? ` (${noImageCount})` : ""}
              </button>
            )
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or seller email..."
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-[#315C50]"
          />

          {noImageCount > 0 && (
            <button
              type="button"
              disabled={bulkBusy}
              onClick={deleteAllWithoutImages}
              className="bg-red-600 text-white px-4 py-1.5 rounded-lg text-xs font-medium hover:bg-red-700 disabled:opacity-50"
            >
              {bulkBusy
                ? "Deleting..."
                : `Delete All Without Images (${noImageCount})`}
            </button>
          )}
        </div>
      </div>

      {/* Listings Table/Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
          No listings match this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const hasImage = item.images && item.images.length > 0;
            return (
              <div
                key={item._id}
                className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  {hasImage ? (
                    <img
                      src={item.images![0]}
                      alt={item.title}
                      className="w-16 h-16 rounded-lg object-cover bg-gray-100 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-[10px] font-semibold text-red-600 flex-shrink-0 text-center px-1">
                      No Image
                    </div>
                  )}

                  <div className="min-w-0">
                    <Link
                      href={`/listing/${item._id}`}
                      className="font-semibold text-[#202522] hover:text-[#315C50] truncate block"
                    >
                      {item.title}
                    </Link>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      Seller: {item.sellerName} ({item.sellerEmail})
                    </p>
                    <div className="flex flex-wrap gap-2 mt-1.5">
                      <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">
                        {item.category}
                      </span>
                      <span className="text-xs bg-emerald-50 text-[#315C50] px-2 py-0.5 rounded">
                        {item.status}
                      </span>
                      {item.isActive === false && (
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded">
                          Deactivated
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    type="button"
                    disabled={busyId === item._id}
                    onClick={() => toggleActive(item)}
                    className="border border-gray-300 text-gray-700 px-3 py-1.5 rounded-lg text-xs hover:bg-gray-50"
                  >
                    {item.isActive === false ? "Reactivate" : "Deactivate"}
                  </button>

                  <button
                    type="button"
                    disabled={busyId === item._id}
                    onClick={() => deleteOne(item._id)}
                    className="bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-red-700 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
