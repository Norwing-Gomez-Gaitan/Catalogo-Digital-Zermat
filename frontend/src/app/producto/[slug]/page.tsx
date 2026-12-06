import React from "react";
import { notFound } from "next/navigation";
import { Header } from "@/components/public/Header";
import { Footer } from "@/components/public/Footer";
import { ProductDetailClient } from "@/components/public/ProductDetailClient";
import { WhatsAppFloatingButton } from "@/components/public/WhatsAppFloatingButton";

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

async function getProductData(slug: string) {
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  try {
    const [configRes, catRes, prodRes] = await Promise.all([
      fetch(`${API_BASE}/public/configuracion`, { cache: "no-store" }).catch(() => null),
      fetch(`${API_BASE}/public/categorias`, { cache: "no-store" }).catch(() => null),
      fetch(`${API_BASE}/public/productos/${slug}`, { cache: "no-store" }).catch(() => null),
    ]);

    if (!prodRes || !prodRes.ok) return null;

    const config = configRes?.ok ? (await configRes.json()).data : null;
    const categorias = catRes?.ok ? (await catRes.json()).data : [];
    const prodData = await prodRes.json();

    return {
      config,
      categorias,
      producto: prodData.data,
      relacionados: prodData.relacionados || [],
    };
  } catch (error) {
    return null;
  }
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const resolvedParams = await params;
  const data = await getProductData(resolvedParams.slug);

  if (!data || !data.producto) {
    notFound();
  }

  const { config, categorias, producto, relacionados } = data;

  return (
    <div className="flex flex-col min-h-screen">
      <Header config={config} categories={categorias} />

      <main className="flex-grow py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <ProductDetailClient
          producto={producto}
          relacionados={relacionados}
          config={config}
        />

        <WhatsAppFloatingButton
          whatsappNumber={config?.whatsapp}
          businessName={config?.nombreNegocio}
        />
      </main>

      <Footer config={config} />
    </div>
  );
}
