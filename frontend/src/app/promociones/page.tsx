import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Header } from "@/components/public/Header";
import { Footer } from "@/components/public/Footer";
import { ProductCard } from "@/components/public/ProductCard";
import { WhatsAppFloatingButton } from "@/components/public/WhatsAppFloatingButton";
import { Tag, Sparkles, MessageCircle, ArrowRight } from "lucide-react";
import { buildWhatsAppGeneralUrl } from "@/lib/whatsapp";

async function getPromotionsData() {
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  try {
    const [configRes, catRes, promoRes, offerProductsRes] = await Promise.all([
      fetch(`${API_BASE}/public/configuracion`, { cache: "no-store" }).catch(() => null),
      fetch(`${API_BASE}/public/categorias`, { cache: "no-store" }).catch(() => null),
      fetch(`${API_BASE}/public/promociones`, { cache: "no-store" }).catch(() => null),
      fetch(`${API_BASE}/public/productos?destacado=true`, { cache: "no-store" }).catch(() => null),
    ]);

    const config = configRes?.ok ? (await configRes.json()).data : null;
    const categorias = catRes?.ok ? (await catRes.json()).data : [];
    const promociones = promoRes?.ok ? (await promoRes.json()).data : [];
    const offerData = offerProductsRes?.ok ? await offerProductsRes.json() : null;

    return {
      config,
      categorias,
      promociones,
      ofertas: offerData?.data || [],
    };
  } catch (error) {
    return { config: null, categorias: [], promociones: [], ofertas: [] };
  }
}

export default async function PromocionesPage() {
  const { config, categorias, promociones, ofertas } = await getPromotionsData();

  const whatsappNumber = config?.whatsapp || "5215512345678";
  const businessName = config?.nombreNegocio || "Promotora de Zermat — Xiomara Gaitán";

  return (
    <div className="flex flex-col min-h-screen">
      <Header config={config} categories={categorias} />

      <main className="flex-grow py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Banner Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 bg-rose-100 text-rose-800 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full mb-3">
            <Tag className="w-3.5 h-3.5" />
            <span>Ofertas & Descuentos Especiales</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-gray-900">
            Promociones de Temporada
          </h1>
          <p className="text-stone-500 text-sm mt-2">
            Disfruta de precios preferenciales en fragancias, cuidado corporal y tratamientos de belleza Zermat.
          </p>
        </div>

        {/* Featured Promotion Banner */}
        {promociones && promociones.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
            {promociones.map((promo: any) => (
              <div
                key={promo.id}
                className="bg-gradient-to-br from-rose-900 to-stone-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-xl relative overflow-hidden"
              >
                <div className="space-y-3 relative z-10">
                  <div className="flex items-center gap-2">
                    <span className="bg-rose-500 text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase">
                      {promo.descuento ? `${promo.descuento}% Descuento` : "Promoción"}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold">
                    {promo.titulo}
                  </h3>
                  <p className="text-stone-300 text-xs sm:text-sm leading-relaxed">
                    {promo.descripcion}
                  </p>
                </div>

                <div className="pt-6 relative z-10 flex items-center gap-3">
                  <a
                    href={buildWhatsAppGeneralUrl(whatsappNumber, businessName)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-full shadow transition-all"
                  >
                    <MessageCircle className="w-4 h-4 fill-current" />
                    <span>Aprovechar por WhatsApp</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Products on Sale */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-rose-100 pb-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-gray-900">
                Productos con Descuento
              </h2>
              <p className="text-stone-500 text-xs mt-0.5">
                Precios especiales por tiempo limitado en artículos seleccionados.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {ofertas.map((prod: any) => (
              <ProductCard
                key={prod.id}
                producto={prod}
                whatsappNumber={whatsappNumber}
                customTemplate={config?.mensajeWhatsApp}
              />
            ))}
          </div>
        </div>

        <WhatsAppFloatingButton
          whatsappNumber={whatsappNumber}
          businessName={businessName}
        />
      </main>

      <Footer config={config} />
    </div>
  );
}
