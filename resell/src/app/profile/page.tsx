"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

type UserProfile = {
  name: string;
  email: string;
  campusLocation?: string;
  contactPreferences?: string;
  phone?: string;
  bio?: string;
};

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const result = await res.json();
        setUser(result.data || null);
      } catch {
        setError("Failed to load profile.");
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const res = await fetch("/api/auth/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to update profile");
      }
      setUser(result.data);
      setMessage("Profile saved successfully!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100vh-73px)] bg-[#F7F8F5] px-6 py-12">
        <div className="max-w-2xl mx-auto">
          <Link href="/" className="text-[#315C50] hover:underline">
            ← Back to Explore
          </Link>

          {loading ? (
            <div className="mt-8 bg-white border border-gray-200 rounded-xl p-8 text-gray-500">
              Loading profile...
            </div>
          ) : !user ? (
            <div className="mt-8 bg-white border border-gray-200 rounded-xl p-8 text-center">
              <h1 className="text-2xl font-bold text-[#202522]">
                Sign in to manage your profile
              </h1>
              <p className="text-gray-600 mt-2 mb-6">
                Set your campus location and contact preferences for buyers and sellers.
              </p>
              <Link
                href="/login"
                className="inline-block bg-[#315C50] text-white px-6 py-2.5 rounded-lg font-medium hover:bg-[#26483F]"
              >
                Sign In / Register
              </Link>
            </div>
          ) : (
            <div className="mt-6 bg-white border border-gray-200 rounded-xl p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-[#202522]">
                    My Student Profile
                  </h1>
                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>

                <Link
                  href={`/seller/${encodeURIComponent(user.email)}`}
                  className="text-sm font-medium text-[#315C50] border border-[#315C50] px-4 py-2 rounded-lg hover:bg-[#315C50] hover:text-white transition"
                >
                  View Public Seller Profile →
                </Link>
              </div>

              <form onSubmit={handleSave} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={user.name}
                    onChange={(e) => setUser({ ...user, name: e.target.value })}
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[#315C50]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Campus / Hostel Location
                    </label>
                    <input
                      type="text"
                      value={user.campusLocation || ""}
                      onChange={(e) =>
                        setUser({ ...user, campusLocation: e.target.value })
                      }
                      placeholder="e.g. Engineering Block / Hostel A"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[#315C50]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Preferred Contact Method
                    </label>
                    <select
                      value={user.contactPreferences || "Email"}
                      onChange={(e) =>
                        setUser({ ...user, contactPreferences: e.target.value })
                      }
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[#315C50]"
                    >
                      <option value="Email">Email</option>
                      <option value="Phone / WhatsApp">Phone / WhatsApp</option>
                      <option value="Campus Meetup">Campus Meetup</option>
                      <option value="Any">Any</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Phone / WhatsApp (Optional)
                  </label>
                  <input
                    type="text"
                    value={user.phone || ""}
                    onChange={(e) => setUser({ ...user, phone: e.target.value })}
                    placeholder="Shown on your seller profile if provided"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[#315C50]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Bio</label>
                  <textarea
                    rows={3}
                    value={user.bio || ""}
                    onChange={(e) => setUser({ ...user, bio: e.target.value })}
                    placeholder="Department, year, or pickup notes for buyers..."
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[#315C50]"
                  />
                </div>

                {error && <p className="text-red-600 text-sm">{error}</p>}
                {message && <p className="text-[#315C50] text-sm">{message}</p>}

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-[#315C50] text-white rounded-lg py-2.5 font-medium hover:bg-[#26483F] disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Profile"}
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
