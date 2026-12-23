"use client";

import { useEffect, useState } from "react";

interface ProductGalleryProps {
  images: string[];
  name: string;
  bestSeller?: boolean;
  discount?: number;
}

export function ProductGallery({
  images,
  name,
  bestSeller,
  discount = 0,
}: ProductGalleryProps) {
  const [selectedImage, setSelectedImage] = useState(0);

  const galleryImages = images.length > 0 ? images : ["/images/placeholder.jpg"];

  useEffect(() => {
    const show = (event: Event) => {
      const index = images.indexOf((event as CustomEvent<string>).detail);
      if (index >= 0) setSelectedImage(index);
    };
    window.addEventListener("pun:photo", show);
    return () => window.removeEventListener("pun:photo", show);
  }, [images]);

  return (
    <div className="relative">
      <div className="bg-white rounded-3xl overflow-hidden shadow-xl border-4 border-transparent hover:border-bubblegum transition-colors animate-rainbow-border">
        <img
          src={galleryImages[selectedImage]}
          alt={name}
          className="w-full aspect-square object-cover"
        />
      </div>

      {galleryImages.length > 1 && (
        <div className="grid grid-cols-5 gap-2 sm:gap-3 mt-4 p-1">
          {galleryImages.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setSelectedImage(index)}
              className={`w-full max-w-20 aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                selectedImage === index
                  ? "border-bubblegum scale-105"
                  : "border-gray-200 hover:border-bubblegum/50"
              }`}
              aria-label={`View image ${index + 1} of ${galleryImages.length}`}
            >
              <img
                src={image}
                alt={`${name} view ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <div className="absolute top-4 left-4 flex flex-col gap-2">
        {discount > 0 && (
          <span className="sale-badge bg-gradient-to-r from-bubblegum to-grape text-white text-sm font-bold px-4 py-1.5 rounded-full shadow-lg">
            💥 Save {discount}%!
          </span>
        )}
      </div>
    </div>
  );
}
