import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Header } from "@/components/public/Header";
import { Footer } from "@/components/public/Footer";
import { ProductCard } from "@/components/public/ProductCard";
import { WhatsAppFloatingButton } from "@/components/public/WhatsAppFloatingButton";
import { HeroBannerImage } from "@/components/public/HeroBannerImage";
import {
  MessageCircle,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Truck,
  HeartHandshake,
  Search,
  Tag,
} from "lucide-react";
import { buildWhatsAppGeneralUrl, DEFAULT_WHATSAPP } from "@/lib/whatsapp";
import { API_BASE } from "@/lib/api";

async function getHomePageData() {
  try {
    const [configRes, catRes, featuredRes, recentRes, promoRes] = await Promise.all([
      fetch(`${API_BASE}/public/configuracion`, { cache: "no-store" }).catch(() => null),
      fetch(`${API_BASE}/public/categorias`, { cache: "no-store" }).catch(() => null),
      fetch(`${API_BASE}/public/destacados?limit=8`, { cache: "no-store" }).catch(() => null),
      fetch(`${API_BASE}/public/productos?limit=4&sortBy=reciente`, { cache: "no-store" }).catch(() => null),
      fetch(`${API_BASE}/public/promociones`, { cache: "no-store" }).catch(() => null),
    ]);

    const config = configRes?.ok ? (await configRes.json()).data : null;
    const categorias = catRes?.ok ? (await catRes.json()).data : [];
    const destacados = featuredRes?.ok ? (await featuredRes.json()).data : [];
    const recientesData = recentRes?.ok ? await recentRes.json() : null;
    const recientes = recientesData?.data || [];
    const promociones = promoRes?.ok ? (await promoRes.json()).data : [];

    return { config, categorias, destacados, recientes, promociones };
  } catch (error) {
    return {
      config: null,
      categorias: [],
      destacados: [],
      recientes: [],
      promociones: [],
    };
  }
}

export default async function HomePage() {
  const { config, categorias, destacados, recientes, promociones } = await getHomePageData();

  const whatsappNumber = config?.whatsapp || DEFAULT_WHATSAPP;
  const businessName = config?.nombreNegocio || "Promotora de Zermat — Xiomara Gaitán";

  return (
    <div className="flex flex-col min-h-screen">
      <Header config={config} categories={categorias} />

      <main className="flex-grow">
        {/* ========================================================
            HERO BANNER
        ======================================================== */}
        <section className="relative overflow-hidden bg-gradient-to-r from-rose-100 via-pink-50 to-stone-100 py-16 sm:py-24 border-b border-rose-100/60">
          <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-96 h-96 bg-pink-200/40 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 translate-y-12 -translate-x-12 w-80 h-80 bg-rose-200/40 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-semibold text-pink-800 border border-pink-200 shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 text-pink-600" />
                  <span>Catálogo Digital Interactivo Zermat</span>
                </div>

                <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-[1.15]">
                  Elegancia, Belleza & Fragancias que{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-700 via-rose-600 to-amber-600">
                    Inspiran
                  </span>
                </h1>

                <p className="text-stone-600 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  Explora las colecciones exclusivas de perfumería fina, tratamientos faciales y cosméticos de alta calidad. Haz tus pedidos de forma directa y sencilla por WhatsApp con tu promotora oficial.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                  <Link
                    href="/catalogo"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-pink-800 hover:bg-pink-900 text-white font-semibold text-sm sm:text-base py-3.5 px-8 rounded-full shadow-lg hover:shadow-xl transition-all"
                  >
                    <span>Ver Catálogo Completo</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <a
                    href={buildWhatsAppGeneralUrl(whatsappNumber, businessName)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-stone-50 text-emerald-700 border-2 border-emerald-500 font-semibold text-sm sm:text-base py-3 px-6 rounded-full shadow-sm hover:shadow-md transition-all"
                  >
                    <MessageCircle className="w-5 h-5 fill-emerald-100" />
                    <span>Asesoría por WhatsApp</span>
                  </a>
                </div>

                {/* Quick Trust Badges */}
                <div className="pt-6 grid grid-cols-3 gap-4 border-t border-rose-200/60 max-w-md mx-auto lg:mx-0">
                  <div className="text-center lg:text-left">
                    <p className="font-bold text-gray-900 text-lg">100%</p>
                    <p className="text-xs text-stone-500">Original Zermat</p>
                  </div>
                  <div className="text-center lg:text-left">
                    <p className="font-bold text-gray-900 text-lg">Sin Registro</p>
                    <p className="text-xs text-stone-500">Consulta libre</p>
                  </div>
                  <div className="text-center lg:text-left">
                    <p className="font-bold text-gray-900 text-lg">Directo</p>
                    <p className="text-xs text-stone-500">Vía WhatsApp</p>
                  </div>
                </div>
              </div>

              {/* Visual Showcase Card */}
              <div className="lg:col-span-5 relative flex justify-center">
                <div className="relative w-full max-w-md aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-gradient-to-br from-rose-100 via-pink-50 to-stone-100">
                  <HeroBannerImage
                    src={config?.bannerUrl}
                    alt="Colección Zermat"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex flex-col justify-end p-6 text-white">
                    <p className="text-xs font-semibold uppercase tracking-wider text-pink-300">
                      Promotora Autorizada
                    </p>
                    <h3 className="font-serif text-2xl font-bold">Xiomara Gaitán</h3>
                    <p className="text-xs text-stone-200 mt-1">
                      Atención personalizada, recomendaciones de fragancias y promociones mensuales.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================
            BARRA DE BÚSQUEDA RÁPIDA
        ======================================================== */}
        <section className="max-w-4xl mx-auto px-4 -mt-7 relative z-20">
          <form action="/catalogo" method="GET" className="bg-white rounded-2xl shadow-xl border border-rose-100 p-2 sm:p-3 flex items-center gap-2">
            <div className="pl-3 text-stone-400">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              name="buscar"
              placeholder="Buscar perfume, crema, maquillaje, código..."
              className="w-full text-sm sm:text-base outline-none text-stone-800 placeholder-stone-400 bg-transparent py-2"
            />
            <button
              type="submit"
              className="bg-pink-700 hover:bg-pink-800 text-white font-medium text-xs sm:text-sm px-5 py-2.5 rounded-xl transition-colors shrink-0"
            >
              Buscar
            </button>
          </form>
        </section>

        {/* ========================================================
            CATEGORÍAS PRINCIPALES
        ======================================================== */}
        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-serif text-3xl font-bold text-gray-900">
              Categorías Principales
            </h2>
            <p className="text-stone-500 text-sm mt-2">
              Explora nuestra cuidada selección de productos diseñados para resaltar tu esencia y bienestar.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 items-start">
            {categorias.map((cat: any) => (
              <Link
                key={cat.id}
                href={`/catalogo?categoria=${cat.slug}`}
                className="group rounded-2xl overflow-hidden bg-white border border-rose-100/70 shadow-sm hover:shadow-xl hover:border-pink-300 transition-all duration-300 flex flex-col"
              >
                <div className="relative w-full aspect-square bg-white p-3 border-b border-rose-50 overflow-hidden">
                  <div className="relative w-full h-full">
                    <Image
                      src={
                        cat.imagen ||
                        "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=600&q=80"
                      }
                      alt={cat.nombre}
                      fill
                      className="object-contain object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>
                <div className="p-4 bg-white">
                  <h3 className="font-serif text-base sm:text-lg font-bold text-gray-900 group-hover:text-pink-700 transition-colors">
                    {cat.nombre}
                  </h3>
                  <p className="text-xs text-stone-500 line-clamp-2 mt-1">
                    {cat.descripcion || "Ver productos"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ========================================================
            PRODUCTOS DESTACADOS
        ======================================================== */}
        <section className="py-16 bg-white border-y border-rose-100/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
              <div>
                <span className="text-xs font-bold text-pink-700 tracking-wider uppercase">
                  Selección Exclusiva
                </span>
                <h2 className="font-serif text-3xl font-bold text-gray-900 mt-1">
                  Productos Destacados
                </h2>
                <p className="text-stone-500 text-sm mt-1">
                  Los favoritos de nuestras clientas por su aroma, duración y calidad.
                </p>
              </div>
              <Link
                href="/catalogo?destacado=true"
                className="mt-4 sm:mt-0 inline-flex items-center gap-1.5 text-sm font-semibold text-pink-700 hover:text-pink-900 transition-colors"
              >
                <span>Ver todos los destacados</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {destacados.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
                {destacados.map((prod: any) => (
                  <ProductCard
                    key={prod.id}
                    producto={prod}
                    whatsappNumber={whatsappNumber}
                    customTemplate={config?.mensajeWhatsApp}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-stone-50 rounded-2xl border border-dashed border-stone-200">
                <p className="text-stone-500 text-sm">Cargando productos destacados...</p>
              </div>
            )}
          </div>
        </section>

        {/* ========================================================
            SECCIÓN DE PROMOCIONES ESPECIALES
        ======================================================== */}
        {promociones && promociones.length > 0 && (
          <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-gradient-to-r from-rose-900 via-pink-800 to-stone-900 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-xl">
              <div className="max-w-xl space-y-4 relative z-10">
                <div className="inline-flex items-center gap-1.5 bg-rose-600/80 backdrop-blur-sm text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                  <Tag className="w-3.5 h-3.5" />
                  <span>Promoción Especial</span>
                </div>
                <h3 className="font-serif text-3xl sm:text-4xl font-bold">
                  {promociones[0].titulo}
                </h3>
                <p className="text-stone-200 text-sm sm:text-base leading-relaxed">
                  {promociones[0].descripcion ||
                    "Aprovecha nuestros descuentos de temporada y llévate tus fragancias y cremas favoritas al mejor precio."}
                </p>
                <div className="pt-2">
                  <Link
                    href="/promociones"
                    className="inline-flex items-center gap-2 bg-white text-stone-900 hover:bg-stone-100 font-semibold text-sm px-6 py-3 rounded-full shadow transition-all"
                  >
                    <span>Ver Promociones Vigentes</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ========================================================
            VENTAJAS Y ASESORÍA PERSONALIZADA
        ======================================================== */}
        <section className="py-16 bg-[#FAF7F2]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-xl mx-auto mb-12">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-gray-900">
                ¿Por qué consultar con Promotora Zermat?
              </h2>
              <p className="text-stone-500 text-xs sm:text-sm mt-2">
                Te brindamos una experiencia confiable, directa y sin intermediarios complicados.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-rose-100 shadow-sm text-center space-y-3">
                <div className="w-12 h-12 bg-pink-100 text-pink-700 rounded-full flex items-center justify-center mx-auto">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-bold text-gray-900">
                  Asesoría Personalizada
                </h3>
                <p className="text-stone-500 text-xs leading-relaxed">
                  Te orientamos para elegir la fragancia o tratamiento facial adecuado para tu tipo de piel, ocasión o gusto.
                </p>
              </div>

              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-rose-100 shadow-sm text-center space-y-3">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-bold text-gray-900">
                  Garantía de Originalidad
                </h3>
                <p className="text-stone-500 text-xs leading-relaxed">
                  Todos los productos son sellados, nuevos y provistos directamente desde la red de distribución autorizada Zermat.
                </p>
              </div>

              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-rose-100 shadow-sm text-center space-y-3">
                <div className="w-12 h-12 bg-rose-100 text-rose-700 rounded-full flex items-center justify-center mx-auto">
                  <Truck className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-bold text-gray-900">
                  Entregas y Envíos
                </h3>
                <p className="text-stone-500 text-xs leading-relaxed">
                  Coordinamos entregas directas o envíos seguros a tu domicilio o punto de entrega de confianza.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Floating WhatsApp Button */}
        <WhatsAppFloatingButton
          whatsappNumber={whatsappNumber}
          businessName={businessName}
        />
      </main>

      <Footer config={config} />
    </div>
  );
}
