"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    campusLocation: "",
    contactPreferences: "Email",
    phone: "",
  });

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email: formData.email, password: formData.password }
          : formData;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Authentication failed");
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100vh-73px)] bg-[#F7F8F5] px-6 py-12 flex items-center justify-center">
        <div className="w-full max-w-md bg-white border border-gray-200 rounded-xl p-8">
          <div className="flex border-b border-gray-200 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition ${
                mode === "login"
                  ? "border-[#315C50] text-[#315C50]"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition ${
                mode === "register"
                  ? "border-[#315C50] text-[#315C50]"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Create Account
            </button>
          </div>

          <h1 className="text-2xl font-bold text-[#202522]">
            {mode === "login" ? "Welcome back" : "Join CampusCart"}
          </h1>
          <p className="text-sm text-gray-600 mt-1 mb-6">
            {mode === "login"
              ? "Sign in to manage listings, favorites, and enquiries."
              : "Create your student profile to buy, sell, or exchange items."}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="block text-sm font-medium mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Aarav Sharma"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[#315C50]"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">
                Student Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="you@university.edu"
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[#315C50]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Password *
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={4}
                placeholder="Enter password"
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[#315C50]"
              />
            </div>

            {mode === "register" && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Campus / Hostel Location
                  </label>
                  <input
                    type="text"
                    name="campusLocation"
                    value={formData.campusLocation}
                    onChange={handleChange}
                    placeholder="e.g. North Hostel Block B"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[#315C50]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Contact Preference
                    </label>
                    <select
                      name="contactPreferences"
                      value={formData.contactPreferences}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#315C50]"
                    >
                      <option value="Email">Email</option>
                      <option value="Phone / WhatsApp">Phone / WhatsApp</option>
                      <option value="Campus Meetup">Campus Meetup</option>
                      <option value="Any">Any</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Phone (Optional)
                    </label>
                    <input
                      type="text"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+91..."
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#315C50]"
                    />
                  </div>
                </div>
              </>
            )}

            {error && <p className="text-red-600 text-sm">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#315C50] text-white rounded-lg py-2.5 font-medium hover:bg-[#26483F] disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                ? "Sign In"
                : "Create Account"}
            </button>
          </form>

          <p className="text-xs text-gray-500 text-center mt-6">
            <Link href="/" className="text-[#315C50] hover:underline">
              ← Continue browsing marketplace
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
