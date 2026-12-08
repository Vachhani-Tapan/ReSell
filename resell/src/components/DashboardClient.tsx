"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type ListingItem = {
  _id: string;
  title: string;
  price: number;
  category: string;
  condition: string;
  listingType: string;
  status: "Available" | "Reserved" | "Sold";
  isActive?: boolean;
  images?: string[];
  createdAt: string;
};

type EnquiryItem = {
  _id: string;
  listingId?: {
    _id: string;
    title: string;
    price: number;
    status: string;
    listingType: string;
    sellerName?: string;
  };
  buyerName: string;
  buyerEmail: string;
  sellerEmail: string;
  message: string;
  offerPrice: number | null;
  status: "Pending" | "Accepted" | "Rejected";
  sellerResponse?: string;
  hasUnreadResponse?: boolean;
  createdAt: string;
};

export default function DashboardClient() {
  const [loading, setLoading] = useState(true);
  const [unauthenticated, setUnauthenticated] = useState(false);
  const [error, setError] = useState("");

  const [myListings, setMyListings] = useState<ListingItem[]>([]);
  const [receivedEnquiries, setReceivedEnquiries] = useState<EnquiryItem[]>([]);
  const [sentEnquiries, setSentEnquiries] = useState<EnquiryItem[]>([]);

  const [activeTab, setActiveTab] = useState<"listings" | "received" | "sent">("listings");
  const [listingFilter, setListingFilter] = useState<string>("All");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [reserveOnAccept, setReserveOnAccept] = useState<Record<string, boolean>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (res.status === 401) {
        setUnauthenticated(true);
        return;
      }
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to load dashboard");
      }
      setUnauthenticated(false);
      setMyListings(result.data.myListings || []);
      setReceivedEnquiries(result.data.receivedEnquiries || []);
      setSentEnquiries(result.data.sentEnquiries || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function updateListing(id: string, updates: Partial<ListingItem>) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/listing/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to update listing");
      }
      setMyListings((prev) =>
        prev.map((item) => (item._id === id ? { ...item, ...result.data } : item))
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteListing(id: string) {
    if (!confirm("Are you sure you want to permanently delete this listing?")) {
      return;
    }
    setBusyId(id);
    try {
      const res = await fetch(`/api/listing/${id}`, { method: "DELETE" });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to delete listing");
      }
      setMyListings((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setBusyId(null);
    }
  }

  async function handleEnquiryDecision(
    enquiryId: string,
    status: "Accepted" | "Rejected"
  ) {
    setBusyId(enquiryId);
    const shouldReserve = reserveOnAccept[enquiryId] ?? true;
    try {
      const res = await fetch(`/api/enquiries/${enquiryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          sellerResponse: replyDrafts[enquiryId] || "",
          markListingReserved: status === "Accepted" && shouldReserve,
        }),
      });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to update enquiry");
      }
      await loadDashboard();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusyId(null);
    }
  }

  async function markSentRead(enquiryId: string) {
    setBusyId(enquiryId);
    try {
      const res = await fetch(`/api/enquiries/${enquiryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "markRead" }),
      });
      if (res.ok) {
        setSentEnquiries((prev) =>
          prev.map((e) =>
            e._id === enquiryId ? { ...e, hasUnreadResponse: false } : e
          )
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
        Loading your dashboard...
      </div>
    );
  }

  if (unauthenticated) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
        <h2 className="text-xl font-semibold text-[#202522]">
          Sign in to access your Dashboard
        </h2>
        <p className="text-gray-600 mt-2 mb-6">
          Manage your listings, respond to buyer offers, and track your sent enquiries.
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

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-700">
        {error}
      </div>
    );
  }

  const activeCount = myListings.filter(
    (l) => l.isActive !== false && l.status === "Available"
  ).length;
  const reservedCount = myListings.filter(
    (l) => l.isActive !== false && l.status === "Reserved"
  ).length;
  const soldCount = myListings.filter((l) => l.status === "Sold").length;
  const deactivatedCount = myListings.filter((l) => l.isActive === false).length;
  const pendingReceivedCount = receivedEnquiries.filter(
    (e) => e.status === "Pending"
  ).length;
  const unreadSentCount = sentEnquiries.filter((e) => e.hasUnreadResponse).length;

  const filteredListings = myListings.filter((item) => {
    if (listingFilter === "All") return true;
    if (listingFilter === "Deactivated") return item.isActive === false;
    return item.isActive !== false && item.status === listingFilter;
  });

  return (
    <div className="space-y-8">
      {/* Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-xs text-gray-500">Available</p>
          <p className="text-2xl font-bold text-[#315C50] mt-1">{activeCount}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-xs text-gray-500">Reserved</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{reservedCount}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-xs text-gray-500">Sold</p>
          <p className="text-2xl font-bold text-gray-700 mt-1">{soldCount}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-xs text-gray-500">Deactivated</p>
          <p className="text-2xl font-bold text-gray-400 mt-1">{deactivatedCount}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-xs text-gray-500">Pending Offers</p>
          <p className="text-2xl font-bold text-[#315C50] mt-1">{pendingReceivedCount}</p>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="flex flex-wrap gap-3 border-b border-gray-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("listings")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            activeTab === "listings"
              ? "bg-[#315C50] text-white"
              : "bg-white border border-gray-200 text-gray-700 hover:border-[#315C50]"
          }`}
        >
          My Listings ({myListings.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("received")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            activeTab === "received"
              ? "bg-[#315C50] text-white"
              : "bg-white border border-gray-200 text-gray-700 hover:border-[#315C50]"
          }`}
        >
          Received Enquiries ({receivedEnquiries.length})
          {pendingReceivedCount > 0 && (
            <span className="ml-2 bg-amber-400 text-gray-900 text-xs font-bold px-2 py-0.5 rounded-full">
              {pendingReceivedCount} pending
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("sent")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            activeTab === "sent"
              ? "bg-[#315C50] text-white"
              : "bg-white border border-gray-200 text-gray-700 hover:border-[#315C50]"
          }`}
        >
          Sent Enquiries ({sentEnquiries.length})
          {unreadSentCount > 0 && (
            <span className="ml-2 bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {unreadSentCount} new
            </span>
          )}
        </button>
      </div>

      {/* Tab 1: My Listings */}
      {activeTab === "listings" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {["All", "Available", "Reserved", "Sold", "Deactivated"].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setListingFilter(filter)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                    listingFilter === filter
                      ? "bg-[#315C50] text-white border-[#315C50]"
                      : "bg-white text-gray-600 border-gray-200 hover:border-[#315C50]"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            <Link
              href="/add-listing"
              className="bg-[#315C50] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#26483F]"
            >
              + New Listing
            </Link>
          </div>

          {filteredListings.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
              No listings in this category.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredListings.map((item) => (
                <div
                  key={item._id}
                  className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={
                        item.images?.[0] ||
                        "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=200"
                      }
                      alt={item.title}
                      className="w-20 h-20 rounded-lg object-cover bg-gray-100 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <Link
                        href={`/listing/${item._id}`}
                        className="font-semibold text-[#202522] hover:text-[#315C50] truncate block"
                      >
                        {item.title}
                      </Link>
                      <p className="text-sm text-[#315C50] font-bold mt-0.5">
                        {item.listingType === "Free" || item.price === 0
                          ? item.listingType
                          : `₹${item.price}`}
                        <span className="text-gray-400 font-normal ml-2">
                          · {item.category} · {item.condition}
                        </span>
                      </p>
                      <div className="flex gap-2 mt-1.5">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            item.status === "Available"
                              ? "bg-emerald-100 text-emerald-800"
                              : item.status === "Reserved"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-gray-200 text-gray-800"
                          }`}
                        >
                          {item.status}
                        </span>
                        {item.isActive === false && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-medium">
                            Deactivated
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Listing Management Controls */}
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={item.status}
                      disabled={busyId === item._id}
                      onChange={(e) =>
                        updateListing(item._id, {
                          status: e.target.value as ListingItem["status"],
                        })
                      }
                      className="border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs bg-white outline-none focus:border-[#315C50]"
                    >
                      <option value="Available">Mark Available</option>
                      <option value="Reserved">Mark Reserved</option>
                      <option value="Sold">Mark Sold</option>
                    </select>

                    <button
                      type="button"
                      disabled={busyId === item._id}
                      onClick={() =>
                        updateListing(item._id, {
                          isActive: item.isActive === false,
                        })
                      }
                      className="border border-gray-300 rounded-lg px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50"
                    >
                      {item.isActive === false ? "Reactivate" : "Deactivate"}
                    </button>

                    <Link
                      href={`/edit-listing/${item._id}`}
                      className="border border-[#315C50] text-[#315C50] rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-[#315C50] hover:text-white transition"
                    >
                      Edit
                    </Link>

                    <button
                      type="button"
                      disabled={busyId === item._id}
                      onClick={() => deleteListing(item._id)}
                      className="border border-red-200 text-red-600 rounded-lg px-3 py-1.5 text-xs hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Received Enquiries & Offers */}
      {activeTab === "received" && (
        <div className="space-y-4">
          {receivedEnquiries.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
              No enquiries or offers received yet.
            </div>
          ) : (
            receivedEnquiries.map((enq) => (
              <div
                key={enq._id}
                className="bg-white border border-gray-200 rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link
                      href={enq.listingId ? `/listing/${enq.listingId._id}` : "#"}
                      className="font-semibold text-[#202522] hover:text-[#315C50]"
                    >
                      {enq.listingId?.title || "Deleted Listing"}
                    </Link>
                    <p className="text-xs text-gray-500 mt-0.5">
                      From: <strong>{enq.buyerName}</strong> ({enq.buyerEmail})
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {enq.offerPrice !== null && enq.offerPrice !== undefined && (
                      <span className="bg-emerald-50 text-[#315C50] border border-emerald-200 text-xs font-bold px-3 py-1 rounded-full">
                        Offer: ₹{enq.offerPrice}
                      </span>
                    )}
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        enq.status === "Pending"
                          ? "bg-amber-100 text-amber-800"
                          : enq.status === "Accepted"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {enq.status}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-gray-700 bg-[#F7F8F5] rounded-lg p-3">
                  {enq.message}
                </p>

                {enq.sellerResponse && (
                  <p className="text-xs text-gray-600">
                    <strong>Your response:</strong> {enq.sellerResponse}
                  </p>
                )}

                {enq.status === "Pending" && (
                  <div className="pt-2 border-t space-y-3">
                    <input
                      type="text"
                      value={replyDrafts[enq._id] || ""}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [enq._id]: e.target.value,
                        }))
                      }
                      placeholder="Optional response note for the buyer (pickup time, counter note, etc.)..."
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#315C50]"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="flex items-center gap-2 text-xs text-gray-600">
                        <input
                          type="checkbox"
                          checked={reserveOnAccept[enq._id] ?? true}
                          onChange={(e) =>
                            setReserveOnAccept((prev) => ({
                              ...prev,
                              [enq._id]: e.target.checked,
                            }))
                          }
                          className="accent-[#315C50]"
                        />
                        Mark listing as Reserved when accepting
                      </label>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busyId === enq._id}
                          onClick={() => handleEnquiryDecision(enq._id, "Accepted")}
                          className="bg-[#315C50] text-white px-4 py-1.5 rounded-lg text-xs font-medium hover:bg-[#26483F] disabled:opacity-50"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          disabled={busyId === enq._id}
                          onClick={() => handleEnquiryDecision(enq._id, "Rejected")}
                          className="border border-red-300 text-red-600 px-4 py-1.5 rounded-lg text-xs font-medium hover:bg-red-50 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Sent Enquiries */}
      {activeTab === "sent" && (
        <div className="space-y-4">
          {sentEnquiries.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
              You haven&apos;t sent any enquiries yet.
            </div>
          ) : (
            sentEnquiries.map((enq) => (
              <div
                key={enq._id}
                className="bg-white border border-gray-200 rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link
                      href={enq.listingId ? `/listing/${enq.listingId._id}` : "#"}
                      className="font-semibold text-[#202522] hover:text-[#315C50]"
                    >
                      {enq.listingId?.title || "Listing"}
                    </Link>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Seller: {enq.sellerEmail}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {enq.offerPrice !== null && enq.offerPrice !== undefined && (
                      <span className="bg-gray-100 text-gray-700 text-xs font-medium px-3 py-1 rounded-full">
                        Your Offer: ₹{enq.offerPrice}
                      </span>
                    )}
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        enq.status === "Pending"
                          ? "bg-amber-100 text-amber-800"
                          : enq.status === "Accepted"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {enq.status}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-gray-700 bg-[#F7F8F5] rounded-lg p-3">
                  {enq.message}
                </p>

                {enq.sellerResponse && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-sm text-[#202522]">
                    <span className="font-semibold">Seller response: </span>
                    {enq.sellerResponse}
                  </div>
                )}

                {enq.hasUnreadResponse && (
                  <button
                    type="button"
                    disabled={busyId === enq._id}
                    onClick={() => markSentRead(enq._id)}
                    className="text-xs font-medium text-[#315C50] hover:underline"
                  >
                    ✓ Mark notification as read
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
