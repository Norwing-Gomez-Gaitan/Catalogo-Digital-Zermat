"use client";

import React, { useState } from "react";
import Image from "next/image";

interface HeroBannerImageProps {
  src?: string | null;
  alt: string;
}

export const HeroBannerImage: React.FC<HeroBannerImageProps> = ({ src, alt }) => {
  const initialSrc = src && src.trim() !== "" ? src : "/images/banner-hero.jpg";
  const [imgSrc, setImgSrc] = useState(initialSrc);

  return (
    <Image
      src={imgSrc}
      alt={alt}
      fill
      className="object-cover"
      priority
      onError={() => {
        if (imgSrc !== "/images/banner-hero.jpg") {
          setImgSrc("/images/banner-hero.jpg");
        }
      }}
    />
  );
};
