"use client";

import React, { useState } from "react";
import Image from "next/image";

interface CategoryImageProps {
  src: string;
  alt: string;
  aspectClass?: string;
  hoverZoom?: boolean;
}

export const CategoryImage: React.FC<CategoryImageProps> = ({
  src,
  alt,
  aspectClass = "aspect-square",
  hoverZoom = false,
}) => {
  const [fitClass, setFitClass] = useState<"object-contain" | "object-fill">("object-fill");

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (!img.naturalWidth || !img.naturalHeight) return;

    const ratio = img.naturalWidth / img.naturalHeight;
    // Si es cuadrada (tanto alta como ancha), se deja normal y completa con object-contain.
    // Si es más ancha que alta o más alta que ancha, se estira al contenedor fijo con object-fill.
    if (ratio >= 0.9 && ratio <= 1.1) {
      setFitClass("object-contain");
    } else {
      setFitClass("object-fill");
    }
  };

  return (
    <div
      className={`relative w-full ${aspectClass} rounded-xl overflow-hidden border border-rose-200/80 bg-white shadow-sm`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        onLoad={handleLoad}
        className={`${fitClass} object-center ${
          hoverZoom ? "group-hover:scale-105 transition-transform duration-500" : ""
        }`}
        sizes="(max-width: 768px) 50vw, 25vw"
      />
    </div>
  );
};
