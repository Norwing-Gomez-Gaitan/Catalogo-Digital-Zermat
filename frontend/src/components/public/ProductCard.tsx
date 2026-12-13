"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MessageCircle, Sparkles, Tag, Eye } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { buildWhatsAppProductUrl, DEFAULT_WHATSAPP } from "@/lib/whatsapp";

interface ProductCardProps {
  producto: {
    id: string;
    nombre: string;
    subnombre?: string | null;
    slug: string;
    codigo: string;
    descripcion: string;
    precio: number | string;
    precioOferta?: number | string | null;
    descuentoSegundaUnidad?: boolean;
    segundoProductoDescuento?: number | string | null;
    segundoProductoPrecio?: number | string | null;
    segundoProductoMensaje?: string | null;
    destacado?: boolean;
    disponibilidad: "DISPONIBLE" | "AGOTADO" | "SOBRE_PEDIDO";
    categoria?: {
      id: string;
      nombre: string;
      slug: string;
    };
    segundaCategoria?: {
      id: string;
      nombre: string;
      slug: string;
    } | null;
    imagenes?: { url: string; imagenPrincipal?: boolean }[];
    variantes?: {
      id: string;
      nombre: string;
      codigo?: string | null;
      descripcion?: string | null;
      precio?: number | string | null;
      precioOferta?: number | string | null;
      disponibilidad: "DISPONIBLE" | "AGOTADO" | "SOBRE_PEDIDO";
      imagenUrl?: string | null;
    }[];
  };
  whatsappNumber?: string;
  customTemplate?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  producto,
  whatsappNumber = DEFAULT_WHATSAPP,
  customTemplate,
}) => {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState<number | null>(null);

  const activeVariant =
    selectedVariantIdx !== null && producto.variantes?.[selectedVariantIdx]
      ? producto.variantes[selectedVariantIdx]
      : null;

  const principalImg =
    activeVariant?.imagenUrl ||
    producto.imagenes?.find((img) => img.imagenPrincipal)?.url ||
    producto.imagenes?.[0]?.url ||
    "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80";

  const activePrecio =
    activeVariant?.precio !== null && activeVariant?.precio !== undefined
      ? activeVariant.precio
      : producto.precio;
  const activePrecioOferta =
    activeVariant?.precioOferta !== null && activeVariant?.precioOferta !== undefined
      ? activeVariant.precioOferta
      : activeVariant?.precio !== null && activeVariant?.precio !== undefined
      ? null
      : producto.precioOferta;

  const isOferta = !!activePrecioOferta && Number(activePrecioOferta) < Number(activePrecio);
  const currentPrice = isOferta ? activePrecioOferta : activePrecio;
  const activeCodigo = activeVariant?.codigo || producto.codigo;
  const activeDisponibilidad = activeVariant?.disponibilidad || producto.disponibilidad;
  const activeDescripcion = activeVariant?.descripcion?.trim() || producto.descripcion;
  const activeNombre = activeVariant
    ? `${producto.nombre} (${activeVariant.nombre})`
    : producto.subnombre
    ? `${producto.nombre} (${producto.subnombre})`
    : producto.nombre;

  const hasSecondUnit = Boolean(
    producto.descuentoSegundaUnidad &&
      (producto.segundoProductoDescuento !== null && producto.segundoProductoDescuento !== undefined ||
        producto.segundoProductoPrecio !== null && producto.segundoProductoPrecio !== undefined)
  );

  const originalPriceNum = Number(producto.precio) || 0;
  const secondUnitPrice =
    producto.segundoProductoPrecio !== null && producto.segundoProductoPrecio !== undefined
      ? Number(producto.segundoProductoPrecio)
      : originalPriceNum * (1 - (Number(producto.segundoProductoDescuento) || 0) / 100);

  const secondUnitPct =
    producto.segundoProductoDescuento !== null && producto.segundoProductoDescuento !== undefined
      ? Math.round(Number(producto.segundoProductoDescuento))
      : originalPriceNum > 0
      ? Math.round((1 - secondUnitPrice / originalPriceNum) * 100)
      : 0;

  const whatsappUrl = buildWhatsAppProductUrl(
    whatsappNumber,
    {
      nombre: activeNombre,
      codigo: activeCodigo,
      precio: activePrecio,
      precioOferta: isOferta ? activePrecioOferta : null,
      descuentoSegundaUnidad: producto.descuentoSegundaUnidad,
      segundoProductoDescuento: producto.segundoProductoDescuento,
      segundoProductoPrecio: producto.segundoProductoPrecio,
    },
    customTemplate
  );

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-rose-100/70 shadow-sm hover:shadow-xl hover:border-pink-300 transition-all duration-300 flex flex-col justify-between">
      <div>
        {/* Badges Header Bar (fuera de la imagen para no taparla) */}
        <div className="px-3.5 pt-3 pb-2 flex items-center justify-between gap-2 bg-white border-b border-rose-50/80 min-h-[2.5rem]">
          <div className="flex flex-wrap items-center gap-1.5">
            {producto.destacado && (
              <span className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-500 to-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm tracking-wide uppercase">
                <Sparkles className="w-2.5 h-2.5" />
                Destacado
              </span>
            )}
            {isOferta && (
              <span className="inline-flex items-center gap-1 bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm tracking-wide uppercase">
                <Tag className="w-2.5 h-2.5" />
                Oferta
              </span>
            )}
          </div>

          <div className="shrink-0">
            {activeDisponibilidad === "DISPONIBLE" && (
              <span className="bg-emerald-500 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm">
                Disponible
              </span>
            )}
            {activeDisponibilidad === "AGOTADO" && (
              <span className="bg-stone-800 text-stone-200 text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm">
                Agotado
              </span>
            )}
            {activeDisponibilidad === "SOBRE_PEDIDO" && (
              <span className="bg-amber-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm">
                Sobre Pedido
              </span>
            )}
          </div>
        </div>

        {/* Image Container */}
        <div className="relative w-full aspect-square bg-white overflow-hidden p-4 border-b border-rose-50">
          <Link href={`/producto/${producto.slug}`} className="relative block w-full h-full">
            <Image
              src={principalImg}
              alt={producto.nombre}
              fill
              className="object-contain object-center group-hover:scale-105 transition-transform duration-500 ease-out"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </Link>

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
          <div className="flex items-center justify-between gap-2 text-xs text-gray-400 mb-1.5">
            <span className="font-medium text-pink-700 tracking-wider uppercase text-[11px] truncate">
              {producto.categoria?.nombre || "Zermat"}
              {producto.segundaCategoria ? ` • ${producto.segundaCategoria.nombre}` : ""}
            </span>
            <span className="bg-stone-100 text-stone-600 font-mono text-[10px] px-2 py-0.5 rounded-md font-semibold shrink-0">
              Cód: {activeCodigo}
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
            {activeDescripcion}
          </p>

          {/* Pricing */}
          <div className="mt-3 flex items-baseline gap-2">
            {isOferta ? (
              <>
                <span className="text-lg font-bold text-rose-700">
                  {formatPrice(activePrecioOferta)}
                </span>
                <span className="text-xs text-gray-400 line-through">
                  {formatPrice(activePrecio)}
                </span>
              </>
            ) : (
              <span className="text-lg font-bold text-gray-900">
                {formatPrice(activePrecio)}
              </span>
            )}
          </div>

          {/* Variantes rápidas */}
          {producto.variantes && producto.variantes.length > 0 && (
            <div className="mt-3 space-y-1.5">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                Variantes:
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedVariantIdx(null)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-colors ${
                    selectedVariantIdx === null
                      ? "bg-pink-700 text-white border-pink-700"
                      : "bg-stone-50 text-stone-700 border-stone-200 hover:border-pink-400"
                  }`}
                >
                  {producto.subnombre || "Principal"}
                </button>
                {producto.variantes.map((v, idx) => (
                  <button
                    key={v.id || idx}
                    type="button"
                    onClick={() =>
                      setSelectedVariantIdx(selectedVariantIdx === idx ? null : idx)
                    }
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-colors ${
                      selectedVariantIdx === idx
                        ? "bg-pink-700 text-white border-pink-700"
                        : "bg-stone-50 text-stone-700 border-stone-200 hover:border-pink-400"
                    }`}
                  >
                    {v.nombre}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Etiqueta Descuento en Segunda Unidad */}
          {hasSecondUnit && (
            <div className="mt-3 rounded-xl overflow-hidden border border-purple-200 shadow-sm text-center">
              <div className="bg-stone-950 text-[#b6a6e6] text-[10px] font-extrabold tracking-widest uppercase pt-1.5 pb-1 px-2">
                SEGUNDA UNIDAD
              </div>
              <div className="bg-[#6d4aa1] text-white py-1.5 px-2 flex items-center justify-center gap-1 leading-none">
                <span className="text-2xl sm:text-3xl font-black tracking-tight">
                  {secondUnitPct}%
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-wider self-end pb-1">
                  DESC.
                </span>
              </div>
              <div className="bg-white px-2.5 py-2">
                <p className="text-xs font-bold text-stone-700">
                  De {formatPrice(producto.precio)}{" "}
                  <span className="text-base font-black text-[#6d4aa1]">
                    a {formatPrice(secondUnitPrice)}
                  </span>
                </p>
              </div>
            </div>
          )}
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
