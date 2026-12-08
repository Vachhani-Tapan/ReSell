
"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type HeroProps = {
  search?: string;
};

export default function Hero({ search = "" }: HeroProps) {
  const [searchText, setSearchText] = useState(search);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    setSearchText(search);
  }, [search]);

  function handleSearch() {
    const value = searchText.trim();
    const params = new URLSearchParams(searchParams.toString());

    if (value) {
      params.set("search", value);
    } else {
      params.delete("search");
    }

    const query = params.toString();
    router.push(query ? `/?${query}` : "/");
  }

  return (
    <section className="bg-[#F7F8F5] px-6 py-20 text-center">
      <h1 className="text-4xl font-bold text-[#202522]">
        Buy, Sell & Discover Around Your Campus.
      </h1>

      <p className="mt-4 text-gray-600">
        Find affordable products and sell your unused items within your campus.
      </p>

      <div className="mx-auto mt-8 flex max-w-xl gap-3">
        <input
          type="text"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch();
          }}
          placeholder="Search books, electronics, furniture..."
          className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#315C50]"
        />

        <button
          onClick={handleSearch}
          className="rounded-lg bg-[#315C50] px-6 py-3 text-white hover:bg-[#26483F]"
        >
          Search
        </button>
      </div>
    </section>
  );
}
