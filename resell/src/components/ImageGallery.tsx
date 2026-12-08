"use client";

import { useState } from "react";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500";

type ImageGalleryProps = {
  images?: string[];
  title: string;
};

export default function ImageGallery({ images = [], title }: ImageGalleryProps) {
  const validImages = images.filter((img) => Boolean(img && img.trim()));
  const gallery = validImages.length > 0 ? validImages : [FALLBACK_IMAGE];
  const [selectedIndex, setSelectedIndex] = useState(0);

  return (
    <div className="space-y-3">
      <div className="bg-gray-100 rounded-xl overflow-hidden h-[400px] border border-gray-200">
        <img
          src={gallery[selectedIndex] || FALLBACK_IMAGE}
          alt={title}
          className="w-full h-full object-cover"
        />
      </div>

      {gallery.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {gallery.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`h-20 w-20 flex-shrink-0 rounded-lg overflow-hidden border-2 transition ${
                selectedIndex === idx
                  ? "border-[#315C50]"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img
                src={img}
                alt={`${title} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
