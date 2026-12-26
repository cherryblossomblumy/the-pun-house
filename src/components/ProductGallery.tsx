"use client";

import { useEffect, useState } from "react";

interface ProductGalleryProps {
  images: string[];
  name: string;
  bestSeller?: boolean;
  discount?: number;
  card?: boolean;
}

export function ProductGallery({
  images,
  name,
  bestSeller,
  discount = 0,
  card = false,
}: ProductGalleryProps) {
  const [selectedImage, setSelectedImage] = useState(0);

  const galleryImages = images.length > 0 ? images : ["/images/placeholder.jpg"];
  const flip = card && galleryImages.length === 2;
  const open = selectedImage === 1;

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
      {flip ? (
        // A real card: hover with a mouse, or tap, to open it.
        <div style={{ perspective: "1400px" }}>
          <button type="button" aria-pressed={open} aria-label={open ? "Close the card" : "Open the card"}
            onPointerEnter={(e) => { if (e.pointerType === "mouse") setSelectedImage(1); }}
            onPointerLeave={(e) => { if (e.pointerType === "mouse") setSelectedImage(0); }}
            onClick={(e) => { const pointer = (e.nativeEvent as PointerEvent).pointerType; if (pointer !== "mouse") setSelectedImage(open ? 0 : 1); }}
            className="relative block aspect-square w-full cursor-pointer rounded-3xl transition-transform duration-700 motion-reduce:transition-none"
            style={{ transformStyle: "preserve-3d", transform: open ? "rotateY(180deg)" : "none" }}>
            <img src={galleryImages[0]} alt={name} className="absolute inset-0 h-full w-full rounded-3xl object-cover" style={{ backfaceVisibility: "hidden" }} />
            <img src={galleryImages[1]} alt={`${name}, inside`} className="absolute inset-0 h-full w-full rounded-3xl object-cover" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }} />
          </button>
          <p className="mt-2 text-center text-2xl text-grape font-hand">{open ? "that's the inside" : <><span className="hidden [@media(hover:hover)]:inline">hover</span><span className="[@media(hover:hover)]:hidden">tap</span> to open the card</>}</p>
        </div>
      ) : (
      <div className="bg-cream rounded-3xl overflow-hidden">
        <img
          src={galleryImages[selectedImage]}
          alt={name}
          className="w-full aspect-square object-cover"
        />
      </div>
      )}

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
            Save {discount}%!
          </span>
        )}
      </div>
    </div>
  );
}
