"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import {
  Package,
  Eye,
  EyeOff,
  FolderTree,
  Sparkles,
  AlertTriangle,
  Plus,
  ArrowRight,
  TrendingUp,
  Tag,
} from "lucide-react";

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      const res = await api.adminRequest("/dashboard");
      setMetrics(res.data);
    } catch (error) {
      console.error("Error fetching dashboard metrics:", error);
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    {
      title: "Total Productos",
      value: metrics?.totalProductos ?? 0,
      icon: Package,
      color: "bg-blue-50 text-blue-700 border-blue-100",
      link: "/admin/productos",
    },
    {
      title: "Publicados",
      value: metrics?.productosPublicados ?? 0,
      icon: Eye,
      color: "bg-emerald-50 text-emerald-700 border-emerald-100",
      link: "/admin/productos?publicado=true",
    },
    {
      title: "Ocultos / Borradores",
      value: metrics?.productosOcultos ?? 0,
      icon: EyeOff,
      color: "bg-stone-50 text-stone-700 border-stone-200",
      link: "/admin/productos?publicado=false",
    },
    {
      title: "Total Categorías",
      value: metrics?.totalCategorias ?? 0,
      icon: FolderTree,
      color: "bg-purple-50 text-purple-700 border-purple-100",
      link: "/admin/categorias",
    },
    {
      title: "Destacados",
      value: metrics?.productosDestacados ?? 0,
      icon: Sparkles,
      color: "bg-amber-50 text-amber-700 border-amber-100",
      link: "/admin/productos?destacado=true",
    },
    {
      title: "Agotados",
      value: metrics?.productosAgotados ?? 0,
      icon: AlertTriangle,
      color: "bg-rose-50 text-rose-700 border-rose-100",
      link: "/admin/productos?disponibilidad=AGOTADO",
    },
  ];

  return (
    <div>
      <AdminHeader title="Dashboard & Métricas" />

      <main className="p-6 sm:p-8 space-y-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-pink-800 to-rose-900 rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">
              Bienvenida al Administrador de Zermat
            </h2>
            <p className="text-stone-200 text-xs sm:text-sm max-w-xl">
              Aquí puedes gestionar todos tus productos, precios, fotografías, promociones y la configuración de WhatsApp para tus clientas.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/productos"
              className="inline-flex items-center gap-2 bg-white text-pink-900 hover:bg-stone-100 font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Producto</span>
            </Link>
            <Link
              href="/admin/configuracion"
              className="inline-flex items-center gap-2 bg-pink-700/80 hover:bg-pink-700 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-all"
            >
              <span>Ajustar WhatsApp</span>
            </Link>
          </div>
        </div>

        {/* Indicators Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {cards.map((c, i) => {
            const Icon = c.icon;
            return (
              <Link
                key={i}
                href={c.link}
                className="bg-white p-4 rounded-2xl border border-stone-200 hover:border-pink-300 shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-500">{c.title}</span>
                  <div className={`p-2 rounded-xl border ${c.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="text-2xl font-bold text-gray-900 group-hover:text-pink-700 transition-colors">
                    {loading ? "..." : c.value}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Quick Access & Recent Products */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Recent Products Table */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg font-bold text-gray-900">
                  Últimos Productos Agregados
                </h3>
                <p className="text-xs text-stone-500">
                  Resumen de los productos registrados recientemente en el catálogo.
                </p>
              </div>
              <Link
                href="/admin/productos"
                className="text-xs font-semibold text-pink-700 hover:text-pink-900 inline-flex items-center gap-1"
              >
                <span>Ver todos</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-100 text-stone-400 font-semibold uppercase tracking-wider">
                    <th className="pb-3">Producto</th>
                    <th className="pb-3">Código</th>
                    <th className="pb-3">Categoría</th>
                    <th className="pb-3">Precio</th>
                    <th className="pb-3">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {metrics?.ultimosProductos?.map((item: any) => {
                    const imgUrl = item.imagenes?.[0]?.url || "/images/logo-zermat.png";
                    return (
                      <tr key={item.id} className="hover:bg-stone-50 transition-colors">
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-3">
                            <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                              <Image src={imgUrl} alt={item.nombre} fill className="object-cover" />
                            </div>
                            <span className="font-medium text-stone-900 line-clamp-1">
                              {item.nombre}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 font-mono font-medium text-stone-600">
                          {item.codigo}
                        </td>
                        <td className="py-3 text-stone-600">
                          {item.categoria?.nombre}
                        </td>
                        <td className="py-3 font-bold text-stone-900">
                          {formatPrice(item.precio)}
                        </td>
                        <td className="py-3">
                          {item.publicado ? (
                            <span className="bg-emerald-50 text-emerald-700 font-semibold px-2 py-0.5 rounded-full text-[10px]">
                              Publicado
                            </span>
                          ) : (
                            <span className="bg-stone-100 text-stone-600 font-semibold px-2 py-0.5 rounded-full text-[10px]">
                              Oculto
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {(!metrics?.ultimosProductos || metrics.ultimosProductos.length === 0) && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-stone-400 text-xs">
                        No hay productos registrados aún.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-4">
              <h3 className="font-serif text-lg font-bold text-gray-900">
                Accesos Directos
              </h3>
              <div className="space-y-2.5">
                <Link
                  href="/admin/productos"
                  className="flex items-center justify-between p-3 rounded-xl bg-stone-50 hover:bg-rose-50 border border-stone-200 hover:border-pink-200 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-pink-100 text-pink-700 flex items-center justify-center">
                      <Package className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-stone-900 group-hover:text-pink-700">Gestionar Productos</p>
                      <p className="text-[10px] text-stone-500">Crear, editar precios y fotos</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-pink-700" />
                </Link>

                <Link
                  href="/admin/categorias"
                  className="flex items-center justify-between p-3 rounded-xl bg-stone-50 hover:bg-rose-50 border border-stone-200 hover:border-pink-200 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
                      <FolderTree className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-stone-900 group-hover:text-purple-700">Categorías</p>
                      <p className="text-[10px] text-stone-500">Perfumería, Maquillaje, etc.</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-purple-700" />
                </Link>

                <Link
                  href="/admin/promociones"
                  className="flex items-center justify-between p-3 rounded-xl bg-stone-50 hover:bg-rose-50 border border-stone-200 hover:border-pink-200 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                      <Tag className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-stone-900 group-hover:text-amber-700">Promociones</p>
                      <p className="text-[10px] text-stone-500">Banners y descuentos activos</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-amber-700" />
                </Link>

                <Link
                  href="/admin/configuracion"
                  className="flex items-center justify-between p-3 rounded-xl bg-stone-50 hover:bg-rose-50 border border-stone-200 hover:border-pink-200 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-stone-900 group-hover:text-emerald-700">WhatsApp & Negocio</p>
                      <p className="text-[10px] text-stone-500">Número y plantilla de mensajes</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-emerald-700" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
