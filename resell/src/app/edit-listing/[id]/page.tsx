"use client";

import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import ImageUploadInput from "@/components/ImageUploadInput";

function EditListingContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [images, setImages] = useState<string[]>([]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    category: "Books",
    condition: "Good",
    listingType: "For Sale",
    status: "Available",
    isActive: true,
    location: "",
  });

  useEffect(() => {
    async function loadListing() {
      if (!id) return;
      try {
        const res = await fetch(`/api/listing/${id}`, { cache: "no-store" });
        const result = await res.json();
        if (!res.ok || !result.data) {
          throw new Error(result.message || "Failed to load listing");
        }
        const item = result.data;
        setFormData({
          title: item.title || "",
          description: item.description || "",
          price: String(item.price ?? 0),
          category: item.category || "Books",
          condition: item.condition || "Good",
          listingType: item.listingType || "For Sale",
          status: item.status || "Available",
          isActive: item.isActive !== false,
          location: item.location || "",
        });
        setImages(Array.isArray(item.images) ? item.images : []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load listing");
      } finally {
        setLoading(false);
      }
    }
    loadListing();
  }, [id]);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    setError("");

    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        price: Number(formData.price),
        category: formData.category,
        condition: formData.condition,
        listingType: formData.listingType,
        status: formData.status,
        isActive: formData.isActive,
        location: formData.location,
        images,
      };

      const res = await fetch(`/api/listing/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to update listing");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return loading ? (
    <div className="bg-white border border-gray-200 rounded-xl p-8 text-gray-500">
      Loading listing...
    </div>
  ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-xl border border-gray-200 p-8 space-y-6"
            >
              <div>
                <label className="block font-medium mb-2">Product Name *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#315C50]"
                />
              </div>

              <div>
                <label className="block font-medium mb-2">Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  required
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#315C50]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium mb-2">Price (₹) *</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    min="0"
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#315C50]"
                  />
                </div>

                <div>
                  <label className="block font-medium mb-2">Status *</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#315C50]"
                  >
                    <option value="Available">Available</option>
                    <option value="Reserved">Reserved</option>
                    <option value="Sold">Sold</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-medium mb-2">Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#315C50]"
                  >
                    <option value="Books">Books</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Stationery">Stationery</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium mb-2">Condition *</label>
                  <select
                    name="condition"
                    value={formData.condition}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#315C50]"
                  >
                    <option value="New">New</option>
                    <option value="Like New">Like New</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium mb-2">Listing Type *</label>
                  <select
                    name="listingType"
                    value={formData.listingType}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#315C50]"
                  >
                    <option value="For Sale">For Sale</option>
                    <option value="Free">Free</option>
                    <option value="Exchange">Exchange</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium mb-2">
                  Campus Location (Optional)
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. Library / Hostel Block A"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#315C50]"
                />
              </div>

              <ImageUploadInput images={images} onChange={setImages} />

              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="h-4 w-4 accent-[#315C50]"
                />
                Listing is active (visible in marketplace discovery)
              </label>

              {error && <p className="text-red-600 text-sm">{error}</p>}

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-[#315C50] text-white rounded-lg py-3 font-medium hover:bg-[#26483F] disabled:opacity-50"
                >
                  {saving ? "Saving Changes..." : "Save Changes"}
                </button>
                <Link
                  href="/dashboard"
                  className="px-6 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </Link>
      </div>
    </form>
  );
}

export default function EditListingPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100vh-73px)] bg-[#F7F8F5] px-6 py-12">
        <div className="max-w-3xl mx-auto">
          <Link href="/dashboard" className="text-[#315C50] hover:underline">
            ← Back to Dashboard
          </Link>

          <h1 className="text-3xl font-bold text-[#202522] mt-6 mb-8">
            Edit Listing
          </h1>

          <Suspense
            fallback={
              <div className="bg-white border border-gray-200 rounded-xl p-8 text-gray-500">
                Loading listing...
              </div>
            }
          >
            <EditListingContent />
          </Suspense>
        </div>
      </main>
    </>
  );
}
