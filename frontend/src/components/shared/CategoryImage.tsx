"use client";

import React, { useState } from "react";
import Image from "next/image";

interface CategoryImageProps {
  src: string;
  alt: string;
  hoverZoom?: boolean;
}

type Orientation = "square" | "landscape" | "portrait";

export const CategoryImage: React.FC<CategoryImageProps> = ({
  src,
  alt,
  hoverZoom = false,
}) => {
  const [orientation, setOrientation] = useState<Orientation>("square");

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (!img.naturalWidth || !img.naturalHeight) return;

    const ratio = img.naturalWidth / img.naturalHeight;
    if (ratio > 1.12) {
      setOrientation("landscape");
    } else if (ratio < 0.88) {
      setOrientation("portrait");
    } else {
      setOrientation("square");
    }
  };

  const aspectClass =
    orientation === "landscape"
      ? "aspect-[4/3]"
      : orientation === "portrait"
      ? "aspect-[3/4]"
      : "aspect-square";

  const fitClass = orientation === "square" ? "object-contain" : "object-fill";

  return (
    <div
      className={`relative w-full ${aspectClass} rounded-xl overflow-hidden border border-rose-200/80 bg-white shadow-sm transition-all duration-300`}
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
