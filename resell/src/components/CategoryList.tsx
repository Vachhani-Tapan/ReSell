
"use client";

import { useRouter, useSearchParams } from "next/navigation";

const categories = [
  "All",
  "Books",
  "Electronics",
  "Furniture",
  "Stationery",
  "Other",
];

export default function CategoryList() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const selectedCategory = searchParams.get("category") || "All";

  function handleCategory(category: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (category === "All") {
      params.delete("category");
    } else {
      params.set("category", category);
    }

    const query = params.toString();
    router.push(query ? `/?${query}` : "/");
  }

  return (
    <section className="max-w-7xl mx-auto px-6 py-10">
      <h2 className="text-xl font-semibold mb-6">
        Browse Categories
      </h2>

      <div className="flex flex-wrap gap-4">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => handleCategory(category)}
            className={`rounded-lg border px-6 py-3 transition ${
              selectedCategory === category
                ? "bg-[#315C50] text-white border-[#315C50]"
                : "bg-white text-gray-700 border-gray-200 hover:border-[#315C50]"
            }`}
          >
            {category}
          </button>
        ))}
      </div>
    </section>
  );
}
