"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { MessageCircle, Sparkles, Tag, Eye } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { buildWhatsAppProductUrl, DEFAULT_WHATSAPP } from "@/lib/whatsapp";

interface ProductCardProps {
  producto: {
    id: string;
    nombre: string;
    slug: string;
    codigo: string;
    descripcion: string;
    precio: number | string;
    precioOferta?: number | string | null;
    destacado?: boolean;
    disponibilidad: "DISPONIBLE" | "AGOTADO" | "SOBRE_PEDIDO";
    categoria?: {
      id: string;
      nombre: string;
      slug: string;
    };
    imagenes?: { url: string; imagenPrincipal?: boolean }[];
  };
  whatsappNumber?: string;
  customTemplate?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  producto,
  whatsappNumber = DEFAULT_WHATSAPP,
  customTemplate,
}) => {
  const principalImg =
    producto.imagenes?.find((img) => img.imagenPrincipal)?.url ||
    producto.imagenes?.[0]?.url ||
    "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80";

  const isOferta = !!producto.precioOferta && Number(producto.precioOferta) < Number(producto.precio);
  const currentPrice = isOferta ? producto.precioOferta : producto.precio;

  const whatsappUrl = buildWhatsAppProductUrl(
    whatsappNumber,
    {
      nombre: producto.nombre,
      codigo: producto.codigo,
      precio: currentPrice,
    },
    customTemplate
  );

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-rose-100/70 shadow-sm hover:shadow-xl hover:border-pink-300 transition-all duration-300 flex flex-col justify-between">
      <div>
        {/* Image Container with Badges */}
        <div className="relative w-full aspect-square bg-gradient-to-b from-stone-50 to-rose-50/30 overflow-hidden">
          <Link href={`/producto/${producto.slug}`} className="block w-full h-full">
            <Image
              src={principalImg}
              alt={producto.nombre}
              fill
              className="object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </Link>

          {/* Badges Overlay */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {producto.destacado && (
              <span className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-500 to-rose-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm tracking-wide uppercase">
                <Sparkles className="w-3 h-3" />
                Destacado
              </span>
            )}
            {isOferta && (
              <span className="inline-flex items-center gap-1 bg-rose-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm tracking-wide uppercase">
                <Tag className="w-3 h-3" />
                Oferta
              </span>
            )}
          </div>

          {/* Availability Status Badge */}
          <div className="absolute top-3 right-3 z-10">
            {producto.disponibilidad === "DISPONIBLE" && (
              <span className="bg-emerald-500/90 backdrop-blur-sm text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm">
                Disponible
              </span>
            )}
            {producto.disponibilidad === "AGOTADO" && (
              <span className="bg-stone-800/90 backdrop-blur-sm text-stone-200 text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm">
                Agotado
              </span>
            )}
            {producto.disponibilidad === "SOBRE_PEDIDO" && (
              <span className="bg-amber-600/90 backdrop-blur-sm text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm">
                Sobre Pedido
              </span>
            )}
          </div>

          {/* Quick View Button on Hover */}
          <Link
            href={`/producto/${producto.slug}`}
            className="absolute bottom-3 right-3 bg-white/90 hover:bg-white text-gray-800 p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            title="Ver detalles del producto"
          >
            <Eye className="w-4 h-4 text-pink-700" />
          </Link>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5">
          {/* Category & Code */}
          <div className="flex items-center justify-between text-xs text-gray-400 mb-1.5">
            <span className="font-medium text-pink-700 tracking-wider uppercase text-[11px]">
              {producto.categoria?.nombre || "Zermat"}
            </span>
            <span className="bg-stone-100 text-stone-600 font-mono text-[10px] px-2 py-0.5 rounded-md font-semibold">
              Cód: {producto.codigo}
            </span>
          </div>

          {/* Product Title */}
          <Link href={`/producto/${producto.slug}`} className="block group-hover:text-pink-700 transition-colors">
            <h3 className="font-medium text-gray-900 text-sm sm:text-base line-clamp-2 min-h-[2.75rem] leading-snug">
              {producto.nombre}
            </h3>
          </Link>

          {/* Short Description */}
          <p className="text-xs text-gray-400 line-clamp-2 mt-1 min-h-[2rem]">
            {producto.descripcion}
          </p>

          {/* Pricing */}
          <div className="mt-3 flex items-baseline gap-2">
            {isOferta ? (
              <>
                <span className="text-lg font-bold text-rose-700">
                  {formatPrice(producto.precioOferta)}
                </span>
                <span className="text-xs text-gray-400 line-through">
                  {formatPrice(producto.precio)}
                </span>
              </>
            ) : (
              <span className="text-lg font-bold text-gray-900">
                {formatPrice(producto.precio)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Card Actions Footer */}
      <div className="p-4 sm:p-5 pt-0">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white text-xs sm:text-sm font-semibold py-2.5 px-3 rounded-xl shadow-sm hover:shadow-md transition-all duration-200"
        >
          <MessageCircle className="w-4 h-4 fill-current shrink-0" />
          <span>Consultar por WhatsApp</span>
        </a>
      </div>
    </div>
  );
};
