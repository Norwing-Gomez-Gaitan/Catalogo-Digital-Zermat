"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MessageCircle, Sparkles, Tag, ShieldCheck, HeartHandshake, Truck, ArrowLeft } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { buildWhatsAppProductUrl, DEFAULT_WHATSAPP } from "@/lib/whatsapp";
import { ProductCard } from "./ProductCard";

interface ProductDetailClientProps {
  producto: any;
  relacionados: any[];
  config: any;
}

export const ProductDetailClient: React.FC<ProductDetailClientProps> = ({
  producto,
  relacionados,
  config,
}) => {
  const imagenes = producto.imagenes && producto.imagenes.length > 0
    ? producto.imagenes
    : [{ url: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80", imagenPrincipal: true }];

  const initialMain = imagenes.find((img: any) => img.imagenPrincipal)?.url || imagenes[0].url;
  const [selectedImage, setSelectedImage] = useState(initialMain);

  const isOferta = !!producto.precioOferta && Number(producto.precioOferta) < Number(producto.precio);
  const currentPrice = isOferta ? producto.precioOferta : producto.precio;

  const whatsappNumber = config?.whatsapp || DEFAULT_WHATSAPP;
  const whatsappUrl = buildWhatsAppProductUrl(
    whatsappNumber,
    {
      nombre: producto.nombre,
      codigo: producto.codigo,
      precio: currentPrice,
    },
    config?.mensajeWhatsApp
  );

  return (
    <div className="space-y-16">
      {/* Back button */}
      <div>
        <Link
          href="/catalogo"
          className="inline-flex items-center gap-2 text-xs font-semibold text-stone-500 hover:text-pink-700 bg-white border border-stone-200 px-4 py-2 rounded-full shadow-sm hover:shadow transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver al Catálogo</span>
        </Link>
      </div>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Gallery */}
        <div className="lg:col-span-6 space-y-4">
          {/* Active Image */}
          <div className="relative aspect-square w-full rounded-3xl overflow-hidden bg-white border border-rose-100 shadow-lg p-4 sm:p-6">
            <div className="relative w-full h-full">
              <Image
                src={selectedImage}
                alt={producto.nombre}
                fill
                className="object-contain object-center"
                priority
              />
            </div>
            {producto.destacado && (
              <span className="absolute top-4 left-4 inline-flex items-center gap-1 bg-gradient-to-r from-amber-500 to-rose-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                Destacado
              </span>
            )}
            {isOferta && (
              <span className="absolute top-4 right-4 inline-flex items-center gap-1 bg-rose-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md uppercase tracking-wider">
                <Tag className="w-3.5 h-3.5" />
                En Oferta
              </span>
            )}
          </div>

          {/* Thumbnails */}
          {imagenes.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {imagenes.map((img: any, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img.url)}
                  className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                    selectedImage === img.url
                      ? "border-pink-600 scale-105 shadow-md"
                      : "border-stone-200 opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image src={img.url} alt={`Vista ${idx + 1}`} fill className="object-contain p-1 bg-white" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Details & WhatsApp Action */}
        <div className="lg:col-span-6 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            {/* Category and Code */}
            <div className="flex items-center justify-between">
              <Link
                href={`/catalogo?categoria=${producto.categoria?.slug}`}
                className="text-xs font-bold uppercase tracking-widest text-pink-700 hover:text-pink-900 bg-pink-50 px-3 py-1 rounded-full"
              >
                {producto.categoria?.nombre}
              </Link>
              <span className="font-mono text-xs font-semibold bg-stone-100 text-stone-700 px-3 py-1 rounded-full">
                Código: {producto.codigo}
              </span>
            </div>

            {/* Product Title */}
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-gray-900 leading-tight">
              {producto.nombre}
            </h1>

            {/* Pricing Section */}
            <div className="bg-rose-50/50 p-4 rounded-2xl border border-rose-100 flex items-baseline gap-4">
              {isOferta ? (
                <>
                  <span className="text-3xl font-extrabold text-rose-700">
                    {formatPrice(producto.precioOferta)}
                  </span>
                  <span className="text-base text-stone-400 line-through">
                    {formatPrice(producto.precio)}
                  </span>
                  <span className="text-xs font-bold text-rose-600 bg-white border border-rose-200 px-2 py-0.5 rounded-full">
                    Ahorras{" "}
                    {formatPrice(Number(producto.precio) - Number(producto.precioOferta))}
                  </span>
                </>
              ) : (
                <span className="text-3xl font-extrabold text-gray-900">
                  {formatPrice(producto.precio)}
                </span>
              )}
            </div>

            {/* Etiqueta Descuento en Segunda Unidad */}
            {producto.descuentoSegundaUnidad &&
              (producto.segundoProductoDescuento !== null && producto.segundoProductoDescuento !== undefined ||
                producto.segundoProductoPrecio !== null && producto.segundoProductoPrecio !== undefined) && (() => {
                  const orig = Number(producto.precio) || 0;
                  const secondPrice =
                    producto.segundoProductoPrecio !== null && producto.segundoProductoPrecio !== undefined
                      ? Number(producto.segundoProductoPrecio)
                      : orig * (1 - (Number(producto.segundoProductoDescuento) || 0) / 100);
                  const pct =
                    producto.segundoProductoDescuento !== null && producto.segundoProductoDescuento !== undefined
                      ? Math.round(Number(producto.segundoProductoDescuento))
                      : orig > 0
                      ? Math.round((1 - secondPrice / orig) * 100)
                      : 0;
                  return (
                    <div className="rounded-2xl overflow-hidden border border-purple-200 shadow-sm text-center max-w-sm">
                      <div className="bg-stone-950 text-[#b6a6e6] text-xs font-extrabold tracking-widest uppercase pt-2 pb-1 px-3">
                        SEGUNDA UNIDAD
                      </div>
                      <div className="bg-[#6d4aa1] text-white py-2 px-3 flex items-center justify-center gap-1.5 leading-none">
                        <span className="text-4xl font-black tracking-tight">{pct}%</span>
                        <span className="text-xs font-extrabold uppercase tracking-wider self-end pb-1">
                          DESC.
                        </span>
                      </div>
                      <div className="bg-white px-4 py-3 space-y-1">
                        {producto.segundoProductoMensaje && (
                          <p className="text-xs font-semibold text-stone-800 uppercase leading-snug">
                            {producto.segundoProductoMensaje}
                          </p>
                        )}
                        <p className="text-xs font-bold text-stone-700">
                          DE {formatPrice(producto.precio)}
                        </p>
                        <p className="text-xl font-black text-[#6d4aa1] leading-tight">
                          a {formatPrice(secondPrice)}
                        </p>
                      </div>
                    </div>
                  );
                })()}

            {/* Availability pill */}
            <div className="flex items-center gap-2 text-xs">
              <span className="font-medium text-stone-500">Disponibilidad:</span>
              {producto.disponibilidad === "DISPONIBLE" && (
                <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-200 font-semibold px-3 py-1 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  En Existencia / Disponible
                </span>
              )}
              {producto.disponibilidad === "AGOTADO" && (
                <span className="text-stone-700 bg-stone-100 font-semibold px-3 py-1 rounded-full">
                  Agotado temporalmente
                </span>
              )}
              {producto.disponibilidad === "SOBRE_PEDIDO" && (
                <span className="text-amber-800 bg-amber-50 border border-amber-200 font-semibold px-3 py-1 rounded-full">
                  Disponible Sobre Pedido
                </span>
              )}
            </div>

            {/* Description */}
            <div className="pt-2 border-t border-stone-200">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
                Descripción del Producto
              </h3>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {producto.descripcion}
              </p>
            </div>
          </div>

          {/* WhatsApp Primary Call To Action */}
          <div className="pt-6 border-t border-stone-200 space-y-3">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-xs text-emerald-900 flex items-start gap-3">
              <MessageCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5 fill-current" />
              <div>
                <p className="font-semibold text-emerald-800">
                  ¿Cómo solicitar este producto?
                </p>
                <p className="text-emerald-700 mt-0.5">
                  Haz clic en el botón de abajo. Se abrirá WhatsApp con el mensaje automático con el nombre y código del producto para que tu asesora Xiomara te confirme stock, entrega y detalles de pago.
                </p>
              </div>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-700 hover:from-emerald-700 hover:to-green-700 text-white font-bold text-base py-4 px-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform active:scale-98"
            >
              <MessageCircle className="w-6 h-6 fill-current" />
              <span>Consultar / Pedir por WhatsApp</span>
            </a>

            {/* Trust highlights */}
            <div className="grid grid-cols-2 gap-3 pt-3 text-[11px] text-stone-500">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Producto original Zermat</span>
              </div>
              <div className="flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-pink-700 shrink-0" />
                <span>Asesoría directa personalizada</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products Section */}
      {relacionados && relacionados.length > 0 && (
        <div className="pt-12 border-t border-rose-100">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-pink-700">
                Sugerencias
              </span>
              <h2 className="font-serif text-2xl font-bold text-gray-900 mt-0.5">
                Productos Relacionados
              </h2>
            </div>
            <Link
              href={`/catalogo?categoria=${producto.categoria?.slug}`}
              className="text-xs font-semibold text-pink-700 hover:text-pink-900"
            >
              Ver más de {producto.categoria?.nombre} →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relacionados.map((item: any) => (
              <ProductCard
                key={item.id}
                producto={item}
                whatsappNumber={whatsappNumber}
                customTemplate={config?.mensajeWhatsApp}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
