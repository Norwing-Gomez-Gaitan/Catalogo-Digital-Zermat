import React from "react";
import Link from "next/link";
import { Header } from "@/components/public/Header";
import { Footer } from "@/components/public/Footer";
import { ProductCard } from "@/components/public/ProductCard";
import { WhatsAppFloatingButton } from "@/components/public/WhatsAppFloatingButton";
import { Search, Filter, SlidersHorizontal, ArrowLeft, ArrowRight, X } from "lucide-react";
import { API_BASE } from "@/lib/api";
import { DEFAULT_WHATSAPP } from "@/lib/whatsapp";

interface CatalogoPageProps {
  searchParams: Promise<{
    buscar?: string;
    categoria?: string;
    orden?: string;
    destacado?: string;
    pagina?: string;
  }>;
}

async function getCatalogData(params: {
  buscar?: string;
  categoria?: string;
  orden?: string;
  destacado?: string;
  pagina?: string;
}) {
  const page = params.pagina ? parseInt(params.pagina) : 1;

  const queryParams = new URLSearchParams();
  if (params.buscar) queryParams.append("search", params.buscar);
  if (params.categoria) queryParams.append("categoriaSlug", params.categoria);
  if (params.destacado === "true") queryParams.append("destacado", "true");
  if (params.orden) queryParams.append("sortBy", params.orden);
  queryParams.append("page", String(page));
  queryParams.append("limit", "12");

  try {
    const [configRes, catRes, productsRes] = await Promise.all([
      fetch(`${API_BASE}/public/configuracion`, { cache: "no-store" }).catch(() => null),
      fetch(`${API_BASE}/public/categorias`, { cache: "no-store" }).catch(() => null),
      fetch(`${API_BASE}/public/productos?${queryParams.toString()}`, { cache: "no-store" }).catch(() => null),
    ]);

    const config = configRes?.ok ? (await configRes.json()).data : null;
    const categorias = catRes?.ok ? (await catRes.json()).data : [];
    const productsData = productsRes?.ok ? await productsRes.json() : null;

    return {
      config,
      categorias,
      productos: productsData?.data || [],
      pagination: productsData?.pagination || { total: 0, page: 1, limit: 12, totalPages: 1 },
    };
  } catch (error) {
    return {
      config: null,
      categorias: [],
      productos: [],
      pagination: { total: 0, page: 1, limit: 12, totalPages: 1 },
    };
  }
}

export default async function CatalogoPage({ searchParams }: CatalogoPageProps) {
  const resolvedParams = await searchParams;
  const { config, categorias, productos, pagination } = await getCatalogData(resolvedParams);

  const whatsappNumber = config?.whatsapp || DEFAULT_WHATSAPP;
  const currentCategory = categorias.find((c: any) => c.slug === resolvedParams.categoria);

  return (
    <div className="flex flex-col min-h-screen">
      <Header config={config} categories={categorias} />

      <main className="flex-grow py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Breadcrumb & Title */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs text-stone-500 mb-2">
            <Link href="/" className="hover:text-pink-700">Inicio</Link>
            <span>/</span>
            <span className="font-semibold text-stone-800">Catálogo Digital</span>
            {currentCategory && (
              <>
                <span>/</span>
                <span className="text-pink-700 font-bold">{currentCategory.nombre}</span>
              </>
            )}
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-gray-900">
            {currentCategory ? currentCategory.nombre : "Catálogo de Productos"}
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            {currentCategory?.descripcion || "Consulta libremente nuestras fragancias, cremas y cosméticos Zermat."}
          </p>
        </div>

        {/* Filters and Search Bar Form */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-rose-100 shadow-sm mb-8 space-y-4">
          <form method="GET" action="/catalogo" className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Search Input */}
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="buscar"
                defaultValue={resolvedParams.buscar || ""}
                placeholder="Buscar por nombre o código (ej: ZER-001)..."
                className="w-full pl-10 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:border-pink-500 transition-colors"
              />
            </div>

            {/* Category Select */}
            <div className="md:col-span-3">
              <select
                name="categoria"
                defaultValue={resolvedParams.categoria || ""}
                className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:border-pink-500 text-stone-700"
              >
                <option value="">Todas las categorías</option>
                {categorias.map((cat: any) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
            </div>

            {/* Order Select */}
            <div className="md:col-span-2">
              <select
                name="orden"
                defaultValue={resolvedParams.orden || "reciente"}
                className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:border-pink-500 text-stone-700"
              >
                <option value="reciente">Más recientes</option>
                <option value="precio_asc">Precio: Menor a Mayor</option>
                <option value="precio_desc">Precio: Mayor a Menor</option>
                <option value="nombre_asc">Nombre A-Z</option>
              </select>
            </div>

            {/* Submit & Reset Button */}
            <div className="md:col-span-2 flex items-center gap-2">
              <button
                type="submit"
                className="w-full bg-pink-700 hover:bg-pink-800 text-white font-medium text-xs sm:text-sm py-2.5 px-4 rounded-xl transition-colors shadow-sm"
              >
                Filtrar
              </button>
              {(resolvedParams.buscar || resolvedParams.categoria || resolvedParams.destacado) && (
                <Link
                  href="/catalogo"
                  className="p-2.5 text-stone-500 hover:text-stone-800 bg-stone-100 hover:bg-stone-200 rounded-xl"
                  title="Limpiar filtros"
                >
                  <X className="w-4 h-4" />
                </Link>
              )}
            </div>
          </form>

          {/* Category Quick Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-stone-100 text-xs">
            <span className="text-stone-400 font-medium mr-1">Filtrar rápido:</span>
            <Link
              href="/catalogo"
              className={`px-3 py-1.5 rounded-full transition-all ${
                !resolvedParams.categoria && !resolvedParams.destacado
                  ? "bg-pink-800 text-white font-semibold"
                  : "bg-stone-100 text-stone-600 hover:bg-rose-50 hover:text-pink-700"
              }`}
            >
              Todos
            </Link>
            <Link
              href="/catalogo?destacado=true"
              className={`px-3 py-1.5 rounded-full transition-all ${
                resolvedParams.destacado === "true"
                  ? "bg-pink-800 text-white font-semibold"
                  : "bg-stone-100 text-stone-600 hover:bg-rose-50 hover:text-pink-700"
              }`}
            >
              ⭐ Destacados
            </Link>
            {categorias.map((cat: any) => (
              <Link
                key={cat.id}
                href={`/catalogo?categoria=${cat.slug}`}
                className={`px-3 py-1.5 rounded-full transition-all ${
                  resolvedParams.categoria === cat.slug
                    ? "bg-pink-800 text-white font-semibold"
                    : "bg-stone-100 text-stone-600 hover:bg-rose-50 hover:text-pink-700"
                }`}
              >
                {cat.nombre}
              </Link>
            ))}
          </div>
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between text-xs text-stone-500 mb-6 px-1">
          <span>
            Mostrando <strong>{productos.length}</strong> de <strong>{pagination.total}</strong> productos disponibles
          </span>
          {pagination.totalPages > 1 && (
            <span>
              Página {pagination.page} de {pagination.totalPages}
            </span>
          )}
        </div>

        {/* Products Grid */}
        {productos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 items-start">
            {productos.map((prod: any) => (
              <ProductCard
                key={prod.id}
                producto={prod}
                whatsappNumber={whatsappNumber}
                customTemplate={config?.mensajeWhatsApp}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-stone-200 p-8 space-y-4">
            <div className="w-16 h-16 bg-rose-50 text-rose-400 rounded-full flex items-center justify-center mx-auto">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-xl font-bold text-gray-800">
              No se encontraron productos
            </h3>
            <p className="text-stone-500 text-sm max-w-md mx-auto">
              No encontramos resultados que coincidan con tus criterios de búsqueda. Intenta con otros términos o categorías.
            </p>
            <Link
              href="/catalogo"
              className="inline-block bg-pink-700 hover:bg-pink-800 text-white text-xs font-semibold px-6 py-2.5 rounded-full transition-colors"
            >
              Ver catálogo completo
            </Link>
          </div>
        )}

        {/* Pagination Controls */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-12">
            {pagination.page > 1 && (
              <Link
                href={`/catalogo?pagina=${pagination.page - 1}${
                  resolvedParams.categoria ? `&categoria=${resolvedParams.categoria}` : ""
                }${resolvedParams.buscar ? `&buscar=${resolvedParams.buscar}` : ""}${
                  resolvedParams.orden ? `&orden=${resolvedParams.orden}` : ""
                }`}
                className="flex items-center gap-1 px-4 py-2 bg-white border border-stone-200 rounded-xl text-xs font-medium text-stone-700 hover:bg-stone-50"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Anterior</span>
              </Link>
            )}

            <div className="flex items-center gap-1 text-xs">
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={`/catalogo?pagina=${p}${
                    resolvedParams.categoria ? `&categoria=${resolvedParams.categoria}` : ""
                  }${resolvedParams.buscar ? `&buscar=${resolvedParams.buscar}` : ""}${
                    resolvedParams.orden ? `&orden=${resolvedParams.orden}` : ""
                  }`}
                  className={`w-9 h-9 flex items-center justify-center rounded-xl font-semibold transition-colors ${
                    p === pagination.page
                      ? "bg-pink-800 text-white"
                      : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                  }`}
                >
                  {p}
                </Link>
              ))}
            </div>

            {pagination.page < pagination.totalPages && (
              <Link
                href={`/catalogo?pagina=${pagination.page + 1}${
                  resolvedParams.categoria ? `&categoria=${resolvedParams.categoria}` : ""
                }${resolvedParams.buscar ? `&buscar=${resolvedParams.buscar}` : ""}${
                  resolvedParams.orden ? `&orden=${resolvedParams.orden}` : ""
                }`}
                className="flex items-center gap-1 px-4 py-2 bg-white border border-stone-200 rounded-xl text-xs font-medium text-stone-700 hover:bg-stone-50"
              >
                <span>Siguiente</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        )}

        <WhatsAppFloatingButton
          whatsappNumber={whatsappNumber}
          businessName={config?.nombreNegocio}
        />
      </main>

      <Footer config={config} />
    </div>
  );
}
