"use client";

import { useRef, useState } from "react";

type ImageUploadInputProps = {
  images: string[];
  onChange: (images: string[]) => void;
};

/**
 * Compresses an image file client-side using HTML5 Canvas (max 1200px, JPEG 0.82).
 * GIFs are returned as-is to preserve animation.
 */
async function compressImage(file: File): Promise<File> {
  if (file.type === "image/gif") return file;

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const maxDim = 1200;
      let { width, height } = img;

      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const compressed = new File(
            [blob],
            file.name.replace(/\.[^.]+$/, ".jpg"),
            { type: "image/jpeg" }
          );
          resolve(compressed.size < file.size ? compressed : file);
        },
        "image/jpeg",
        0.82
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export default function ImageUploadInput({
  images,
  onChange,
}: ImageUploadInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [showUrlInput, setShowUrlInput] = useState(false);

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;

    setUploading(true);
    setUploadError("");

    try {
      const formData = new FormData();
      const rawFiles = Array.from(fileList);

      for (const file of rawFiles) {
        const compressed = await compressImage(file);
        formData.append("files", compressed);
      }

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to upload image(s)");
      }

      onChange([...images, ...(result.urls || [])]);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Image upload failed"
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function removeImage(index: number) {
    onChange(images.filter((_, i) => i !== index));
  }

  function addManualUrl() {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    onChange([...images, trimmed]);
    setUrlInput("");
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block font-medium">Product Images</label>
        <button
          type="button"
          onClick={() => setShowUrlInput((prev) => !prev)}
          className="text-xs text-[#315C50] hover:underline"
        >
          {showUrlInput ? "Hide URL input" : "+ Add via URL instead"}
        </button>
      </div>

      {/* Local File Picker / Dropzone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        className="cursor-pointer rounded-xl border-2 border-dashed border-gray-300 bg-[#F7F8F5] p-6 text-center hover:border-[#315C50] transition"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />

        <p className="text-sm font-medium text-[#202522]">
          {uploading
            ? "Compressing & uploading images..."
            : "Click to select images from your device, or drag & drop"}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          JPG, PNG, WebP, or GIF (automatically compressed before upload)
        </p>
      </div>

      {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}

      {/* Optional Manual URL Input */}
      {showUrlInput && (
        <div className="flex gap-2">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com/image.jpg"
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#315C50]"
          />
          <button
            type="button"
            onClick={addManualUrl}
            className="border border-[#315C50] text-[#315C50] px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#315C50] hover:text-white transition"
          >
            Add
          </button>
        </div>
      )}

      {/* Previews */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 pt-1">
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="relative group h-24 rounded-lg overflow-hidden border border-gray-200 bg-gray-100"
            >
              <img
                src={url}
                alt={`Upload preview ${idx + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeImage(idx)}
                title="Remove image"
                className="absolute top-1 right-1 bg-black/70 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
