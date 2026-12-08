
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ImageUploadInput from "@/components/ImageUploadInput";

export default function AddListing() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [images, setImages] = useState<string[]>([]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    category: "Books",
    condition: "Good",
    listingType: "For Sale",
    sellerName: "",
    sellerEmail: "",
    location: "",
  });

  useEffect(() => {
    async function prefillUser() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const result = await res.json();
        if (result.data) {
          setFormData((prev) => ({
            ...prev,
            sellerName: prev.sellerName || result.data.name || "",
            sellerEmail: prev.sellerEmail || result.data.email || "",
            location: prev.location || result.data.campusLocation || "",
          }));
        }
      } catch {
        // Ignore if not signed in
      }
    }
    prefillUser();
  }, []);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const productData = {
        ...formData,
        price: Number(formData.price),
        images,
      };

      const response = await fetch("/api/listing", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(productData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create listing");
      }

      alert("Product listed successfully!");

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F8F5] px-6 py-12">

      <div className="max-w-3xl mx-auto">

        <Link
          href="/"
          className="text-[#315C50] hover:underline"
        >
          ← Back to Home
        </Link>

        <div className="mt-6 mb-8">
          <h1 className="text-3xl font-bold text-[#202522]">
            Add Your Listing
          </h1>

          <p className="mt-2 text-gray-600">
            Enter your product details and make it available
            to other students.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-gray-200 p-8 space-y-6"
        >

          {/* Product Title */}
          <div>
            <label className="block font-medium mb-2">
              Product Name *
            </label>

            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Example: Engineering Mathematics Book"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#315C50]"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block font-medium mb-2">
              Description *
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your product..."
              rows={4}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#315C50]"
            />
          </div>

          {/* Price */}
          <div>
            <label className="block font-medium mb-2">
              Price (₹) *
            </label>

            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="Enter price"
              min="0"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#315C50]"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block font-medium mb-2">
              Category *
            </label>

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

          {/* Condition */}
          <div>
            <label className="block font-medium mb-2">
              Product Condition *
            </label>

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

          {/* Listing Type */}
          <div>
            <label className="block font-medium mb-2">
              Listing Type *
            </label>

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

          {/* Product Images */}
          <ImageUploadInput images={images} onChange={setImages} />

          {/* Seller Name */}
          <div>
            <label className="block font-medium mb-2">
              Your Name *
            </label>

            <input
              type="text"
              name="sellerName"
              value={formData.sellerName}
              onChange={handleChange}
              placeholder="Enter your name"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#315C50]"
            />
          </div>

          {/* Seller Email */}
          <div>
            <label className="block font-medium mb-2">
              Your Email *
            </label>

            <input
              type="email"
              name="sellerEmail"
              value={formData.sellerEmail}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#315C50]"
            />
          </div>

          {/* Error Message */}
          {error && (
            <p className="text-red-600 text-sm">
              {error}
            </p>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#315C50] text-white rounded-lg py-3 font-medium hover:bg-[#26483F] disabled:opacity-50"
          >
            {loading ? "Creating Listing..." : "Create Listing"}
          </button>

        </form>
      </div>
    </main>
  );
}
