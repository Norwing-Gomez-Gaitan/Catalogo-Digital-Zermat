"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import {
  Package,
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Sparkles,
  Upload,
  X,
  AlertCircle,
  CheckCircle2,
  ImageIcon,
} from "lucide-react";

export default function AdminProductosPage() {
  const [productos, setProductos] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, totalPages: 1, total: 0 });

  // Filters
  const [search, setSearch] = useState("");
  const [selectedCategoria, setSelectedCategoria] = useState("");

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [formData, setFormData] = useState({
    nombre: "",
    subnombre: "",
    codigo: "",
    categoriaId: "",
    segundaCategoriaId: "",
    descripcion: "",
    precio: "",
    precioOferta: "",
    disponibilidad: "DISPONIBLE",
    destacado: false,
    publicado: true,
    descuentoSegundaUnidad: false,
    segundoProductoDescuento: "",
    segundoProductoPrecio: "",
    imagenes: [] as { url: string; imagenPrincipal: boolean; orden: number }[],
    variantes: [] as {
      nombre: string;
      codigo: string;
      descripcion: string;
      precio: string;
      precioOferta: string;
      disponibilidad: string;
      imagenUrl: string;
    }[],
  });

  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingVariantIdx, setUploadingVariantIdx] = useState<number | null>(null);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchCategorias();
  }, []);

  useEffect(() => {
    fetchProductos();
  }, [pagination.page, selectedCategoria]);

  const fetchCategorias = async () => {
    try {
      const res = await api.adminRequest("/categorias");
      setCategorias(res.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchProductos = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (selectedCategoria) params.append("categoriaId", selectedCategoria);
      params.append("page", String(pagination.page));
      params.append("limit", "12");

      const res = await api.adminRequest(`/productos?${params.toString()}`);
      setProductos(res.data || []);
      if (res.pagination) {
        setPagination(res.pagination);
      }
    } catch (error: any) {
      setFeedback({ type: "error", message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setModalError(null);
    setFormData({
      nombre: "",
      subnombre: "",
      codigo: "",
      categoriaId: categorias[0]?.id || "",
      segundaCategoriaId: "",
      descripcion: "",
      precio: "",
      precioOferta: "",
      disponibilidad: "DISPONIBLE",
      destacado: false,
      publicado: true,
      descuentoSegundaUnidad: false,
      segundoProductoDescuento: "",
      segundoProductoPrecio: "",
      imagenes: [],
      variantes: [],
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (prod: any) => {
    setEditingProduct(prod);
    setModalError(null);
    setFormData({
      nombre: prod.nombre,
      subnombre: prod.subnombre || "",
      codigo: prod.codigo || "",
      categoriaId: prod.categoriaId,
      segundaCategoriaId: prod.segundaCategoriaId || "",
      descripcion: prod.descripcion,
      precio: String(Math.round(Number(prod.precio))),
      precioOferta: prod.precioOferta ? String(Math.round(Number(prod.precioOferta))) : "",
      disponibilidad: prod.disponibilidad,
      destacado: prod.destacado,
      publicado: prod.publicado,
      descuentoSegundaUnidad: Boolean(prod.descuentoSegundaUnidad),
      segundoProductoDescuento: prod.segundoProductoDescuento
        ? String(Math.round(Number(prod.segundoProductoDescuento)))
        : "",
      segundoProductoPrecio: prod.segundoProductoPrecio
        ? String(Math.round(Number(prod.segundoProductoPrecio)))
        : "",
      imagenes: prod.imagenes?.map((img: any) => ({
        url: img.url,
        imagenPrincipal: img.imagenPrincipal,
        orden: img.orden,
      })) || [],
      variantes:
        prod.variantes?.map((v: any) => ({
          nombre: v.nombre || "",
          codigo: v.codigo || "",
          descripcion: v.descripcion || "",
          precio: v.precio !== null && v.precio !== undefined ? String(Math.round(Number(v.precio))) : "",
          precioOferta:
            v.precioOferta !== null && v.precioOferta !== undefined
              ? String(Math.round(Number(v.precioOferta)))
              : "",
          disponibilidad: v.disponibilidad || "DISPONIBLE",
          imagenUrl: v.imagenUrl || "",
        })) || [],
    });
    setModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const url = await api.uploadImage(file, "productos");
      const isFirst = formData.imagenes.length === 0;
      setFormData((prev) => ({
        ...prev,
        imagenes: [
          ...prev.imagenes,
          { url, imagenPrincipal: isFirst, orden: prev.imagenes.length },
        ],
      }));
    } catch (error: any) {
      alert(error.message || "Error al subir la imagen");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    const isFirst = formData.imagenes.length === 0;
    setFormData((prev) => ({
      ...prev,
      imagenes: [
        ...prev.imagenes,
        { url: imageUrlInput.trim(), imagenPrincipal: isFirst, orden: prev.imagenes.length },
      ],
    }));
    setImageUrlInput("");
  };

  const handleSetPrincipalImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      imagenes: prev.imagenes.map((img, i) => ({
        ...img,
        imagenPrincipal: i === index,
      })),
    }));
  };

  const handleRemoveImage = (index: number) => {
    setFormData((prev) => {
      const filtered = prev.imagenes.filter((_, i) => i !== index);
      if (filtered.length > 0 && !filtered.some((img) => img.imagenPrincipal)) {
        filtered[0].imagenPrincipal = true;
      }
      return { ...prev, imagenes: filtered };
    });
  };

  const handleAddVariant = () => {
    setFormData((prev) => ({
      ...prev,
      variantes: [
        ...prev.variantes,
        {
          nombre: "",
          codigo: "",
          descripcion: "",
          precio: "",
          precioOferta: "",
          disponibilidad: "DISPONIBLE",
          imagenUrl: "",
        },
      ],
    }));
  };

  const handleUpdateVariant = (idx: number, field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      variantes: prev.variantes.map((v, i) => (i === idx ? { ...v, [field]: value } : v)),
    }));
  };

  const handleRemoveVariant = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      variantes: prev.variantes.filter((_, i) => i !== idx),
    }));
  };

  const handleVariantImageUpload = async (
    idx: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingVariantIdx(idx);
    try {
      const url = await api.uploadImage(file, "variantes");
      handleUpdateVariant(idx, "imagenUrl", url);
    } catch (error: any) {
      alert(error.message || "Error al subir la imagen de la variante");
    } finally {
      setUploadingVariantIdx(null);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setModalError(null);

    const payload = {
      nombre: formData.nombre.trim(),
      subnombre: formData.subnombre.trim() || null,
      ...(formData.codigo.trim() ? { codigo: formData.codigo.trim() } : {}),
      categoriaId: formData.categoriaId,
      segundaCategoriaId: formData.segundaCategoriaId || null,
      descripcion: formData.descripcion.trim(),
      precio: Math.round(parseFloat(formData.precio)),
      precioOferta: formData.precioOferta ? Math.round(parseFloat(formData.precioOferta)) : null,
      disponibilidad: formData.disponibilidad,
      destacado: formData.destacado,
      publicado: formData.publicado,
      descuentoSegundaUnidad: formData.descuentoSegundaUnidad,
      segundoProductoDescuento:
        formData.descuentoSegundaUnidad && formData.segundoProductoDescuento
          ? Math.round(parseFloat(formData.segundoProductoDescuento))
          : null,
      segundoProductoPrecio:
        formData.descuentoSegundaUnidad && formData.segundoProductoPrecio
          ? Math.round(parseFloat(formData.segundoProductoPrecio))
          : null,
      imagenes: formData.imagenes,
      variantes: formData.variantes
        .filter((v) => v.nombre.trim() !== "")
        .map((v, idx) => ({
          nombre: v.nombre.trim(),
          codigo: v.codigo.trim() || null,
          descripcion: v.descripcion.trim() || null,
          precio: v.precio ? Math.round(parseFloat(v.precio)) : null,
          precioOferta: v.precioOferta ? Math.round(parseFloat(v.precioOferta)) : null,
          disponibilidad: v.disponibilidad || "DISPONIBLE",
          imagenUrl: v.imagenUrl.trim() || null,
          orden: idx,
        })),
    };

    try {
      if (editingProduct) {
        await api.adminRequest(`/productos/${editingProduct.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setFeedback({ type: "success", message: "Producto actualizado correctamente" });
      } else {
        await api.adminRequest("/productos", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setFeedback({ type: "success", message: "Producto creado exitosamente" });
      }
      setModalOpen(false);
      fetchProductos();
    } catch (error: any) {
      const msg = error.message || "Error al guardar el producto";
      setModalError(msg);
      setFeedback({ type: "error", message: msg });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este producto? Esta acción no se puede deshacer.")) {
      return;
    }
    try {
      await api.adminRequest(`/productos/${id}`, { method: "DELETE" });
      setFeedback({ type: "success", message: "Producto eliminado correctamente" });
      fetchProductos();
    } catch (error: any) {
      setFeedback({ type: "error", message: error.message || "Error al eliminar producto" });
    }
  };

  const handleTogglePublished = async (id: string) => {
    try {
      await api.adminRequest(`/productos/${id}/toggle-published`, { method: "PATCH" });
      fetchProductos();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleToggleFeatured = async (id: string) => {
    try {
      await api.adminRequest(`/productos/${id}/toggle-featured`, { method: "PATCH" });
      fetchProductos();
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div>
      <AdminHeader title="Gestión de Productos" />

      <main className="p-6 sm:p-8 space-y-6">
        {/* Feedback Alert */}
        {feedback && (
          <div
            className={`p-4 rounded-2xl flex items-center justify-between text-xs font-semibold ${
              feedback.type === "success"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-rose-50 text-rose-800 border border-rose-200"
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600" />
              )}
              <span>{feedback.message}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="p-1 hover:opacity-75">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Toolbar Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchProductos();
              }}
              className="relative"
            >
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar por nombre o código..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-3 py-2 bg-white border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-pink-600 w-56 sm:w-64"
              />
            </form>

            {/* Category Filter */}
            <select
              value={selectedCategoria}
              onChange={(e) => setSelectedCategoria(e.target.value)}
              className="py-2 px-3 bg-white border border-stone-200 rounded-xl text-xs text-stone-700 focus:outline-none"
            >
              <option value="">Todas las categorías</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-2 bg-pink-700 hover:bg-pink-800 text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Producto</span>
          </button>
        </div>

        {/* Products Table */}
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Producto</th>
                  <th className="py-3.5 px-4">Código</th>
                  <th className="py-3.5 px-4">Categoría</th>
                  <th className="py-3.5 px-4">Precio</th>
                  <th className="py-3.5 px-4">Estado</th>
                  <th className="py-3.5 px-4">Destacado</th>
                  <th className="py-3.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {productos.map((prod) => {
                  const mainImage =
                    prod.imagenes?.find((img: any) => img.imagenPrincipal)?.url ||
                    prod.imagenes?.[0]?.url ||
                    "/images/logo-zermat.png";

                  return (
                    <tr key={prod.id} className="hover:bg-stone-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                            <Image src={mainImage} alt={prod.nombre} fill className="object-cover" />
                          </div>
                          <div>
                            <p className="font-bold text-stone-900 line-clamp-1">{prod.nombre}</p>
                            <p className="text-[11px] text-stone-400 capitalize">
                              {prod.disponibilidad.toLowerCase().replace("_", " ")}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-mono font-bold text-pink-700">
                        {prod.codigo}
                      </td>

                      <td className="py-3 px-4 text-stone-600">
                        <span>{prod.categoria?.nombre || "—"}</span>
                        {prod.segundaCategoria && (
                          <span className="block text-[10px] text-pink-700 font-semibold">
                            + {prod.segundaCategoria.nombre}
                          </span>
                        )}
                        {prod.variantes && prod.variantes.length > 0 && (
                          <span className="inline-block mt-0.5 text-[10px] bg-purple-50 text-purple-700 font-semibold px-1.5 py-0.5 rounded">
                            {prod.variantes.length} variante(s)
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-bold text-stone-900">
                          {formatPrice(prod.precio)}
                        </span>
                        {prod.precioOferta && (
                          <span className="block text-[10px] text-rose-600 font-semibold">
                            Oferta: {formatPrice(prod.precioOferta)}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleTogglePublished(prod.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                            prod.publicado
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-stone-100 text-stone-500 border border-stone-200"
                          }`}
                          title="Haga clic para alternar visibilidad pública"
                        >
                          {prod.publicado ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          <span>{prod.publicado ? "Publicado" : "Oculto"}</span>
                        </button>
                      </td>

                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleToggleFeatured(prod.id)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            prod.destacado
                              ? "text-amber-500 bg-amber-50"
                              : "text-stone-300 hover:text-stone-400"
                          }`}
                          title="Alternar destacado"
                        >
                          <Sparkles className="w-4 h-4 fill-current" />
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(prod)}
                            className="p-1.5 text-stone-500 hover:text-pink-700 hover:bg-stone-100 rounded-lg transition-colors"
                            title="Editar producto"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(prod.id)}
                            className="p-1.5 text-stone-500 hover:text-rose-600 hover:bg-stone-100 rounded-lg transition-colors"
                            title="Eliminar producto"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {productos.length === 0 && !loading && (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-stone-400">
                      No se encontraron productos registrados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Create / Edit Product */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4 shrink-0 bg-white">
                <h3 className="font-serif text-xl font-bold text-gray-900">
                  {editingProduct ? "Editar Producto" : "Registrar Nuevo Producto"}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
                <div className="p-6 overflow-y-auto flex-1 space-y-4">
                {modalError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{modalError}</span>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Nombre */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Nombre del Producto *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      placeholder="Ej: Perfume Alicia Glamour 100ml"
                      className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-pink-600"
                    />
                  </div>

                  {/* Código */}
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Código / Referencia (Opcional)
                    </label>
                    <input
                      type="text"
                      value={formData.codigo}
                      onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
                      placeholder="Ej: ZER-001 (opcional)"
                      className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-pink-600"
                    />
                  </div>

                  {/* Categoría Principal */}
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Categoría Principal *
                    </label>
                    <select
                      required
                      value={formData.categoriaId}
                      onChange={(e) => setFormData({ ...formData, categoriaId: e.target.value })}
                      className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-pink-600"
                    >
                      <option value="">Selecciona categoría</option>
                      {categorias.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Segunda Categoría (Opcional) */}
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Segunda Categoría (Opcional)
                    </label>
                    <select
                      value={formData.segundaCategoriaId}
                      onChange={(e) =>
                        setFormData({ ...formData, segundaCategoriaId: e.target.value })
                      }
                      className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-pink-600"
                    >
                      <option value="">Ninguna</option>
                      {categorias
                        .filter((c) => c.id !== formData.categoriaId)
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nombre}
                          </option>
                        ))}
                    </select>
                  </div>

                  {/* Precio Normal */}
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Precio Normal (C$ Córdobas) *
                    </label>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      required
                      value={formData.precio}
                      onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                      placeholder="650"
                      className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-pink-600"
                    />
                  </div>

                  {/* Precio Oferta */}
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Precio Promocional / Oferta (Opcional)
                    </label>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      value={formData.precioOferta}
                      onChange={(e) => setFormData({ ...formData, precioOferta: e.target.value })}
                      placeholder="550"
                      className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-pink-600"
                    />
                  </div>

                  {/* Disponibilidad */}
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Estado de Disponibilidad
                    </label>
                    <select
                      value={formData.disponibilidad}
                      onChange={(e) => setFormData({ ...formData, disponibilidad: e.target.value })}
                      className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-pink-600"
                    >
                      <option value="DISPONIBLE">Disponible</option>
                      <option value="AGOTADO">Agotado</option>
                      <option value="SOBRE_PEDIDO">Sobre Pedido</option>
                    </select>
                  </div>

                  {/* Flags: Publicado, Destacado y Descuento en segundo producto */}
                  <div className="sm:col-span-2 flex flex-wrap items-center gap-6 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-stone-700">
                      <input
                        type="checkbox"
                        checked={formData.publicado}
                        onChange={(e) => setFormData({ ...formData, publicado: e.target.checked })}
                        className="rounded text-pink-700 focus:ring-pink-600"
                      />
                      <span>Publicar en catálogo</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-stone-700">
                      <input
                        type="checkbox"
                        checked={formData.destacado}
                        onChange={(e) => setFormData({ ...formData, destacado: e.target.checked })}
                        className="rounded text-pink-700 focus:ring-pink-600"
                      />
                      <span>Marcar como Destacado</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-purple-800">
                      <input
                        type="checkbox"
                        checked={formData.descuentoSegundaUnidad}
                        onChange={(e) =>
                          setFormData({ ...formData, descuentoSegundaUnidad: e.target.checked })
                        }
                        className="rounded text-purple-700 focus:ring-purple-600"
                      />
                      <span>Descuento en segundo producto</span>
                    </label>
                  </div>

                  {/* Apartado Descuento en Segundo Producto */}
                  {formData.descuentoSegundaUnidad && (
                    <div className="sm:col-span-2 bg-purple-50/80 border border-purple-200 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-purple-900">
                          Promoción Segunda Unidad
                        </span>
                        <span className="text-[11px] text-purple-700">
                          Ingresa % o establece el precio manualmente
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-purple-900 mb-1">
                            Descuento (%)
                          </label>
                          <input
                            type="number"
                            step="1"
                            min="0"
                            max="100"
                            value={formData.segundoProductoDescuento}
                            onChange={(e) => {
                              const pctStr = e.target.value;
                              const pct = parseFloat(pctStr);
                              const base = parseFloat(formData.precio);
                              let nextPrice = formData.segundoProductoPrecio;
                              if (!isNaN(pct) && !isNaN(base) && base > 0) {
                                nextPrice = String(Math.round(base * (1 - pct / 100)));
                              }
                              setFormData({
                                ...formData,
                                segundoProductoDescuento: pctStr,
                                segundoProductoPrecio: nextPrice,
                              });
                            }}
                            placeholder="Ej: 40"
                            className="w-full px-3 py-2 bg-white border border-purple-200 rounded-xl text-xs focus:outline-none focus:border-purple-600"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-purple-900 mb-1">
                            Precio Segundo Producto (C$)
                          </label>
                          <input
                            type="number"
                            step="1"
                            min="0"
                            value={formData.segundoProductoPrecio}
                            onChange={(e) => {
                              const priceStr = e.target.value;
                              const manualPrice = parseFloat(priceStr);
                              const base = parseFloat(formData.precio);
                              let nextPct = formData.segundoProductoDescuento;
                              if (!isNaN(manualPrice) && !isNaN(base) && base > 0 && manualPrice <= base) {
                                nextPct = String(Math.round((1 - manualPrice / base) * 100));
                              }
                              setFormData({
                                ...formData,
                                segundoProductoPrecio: priceStr,
                                segundoProductoDescuento: nextPct,
                              });
                            }}
                            placeholder="Ej: 390"
                            className="w-full px-3 py-2 bg-white border border-purple-200 rounded-xl text-xs focus:outline-none focus:border-purple-600"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Descripción */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Descripción Completa *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={formData.descripcion}
                      onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                      placeholder="Notas aromáticas, beneficios, modo de uso..."
                      className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-pink-600"
                    />
                  </div>

                  {/* Image Management */}
                  <div className="sm:col-span-2 space-y-3 pt-2 border-t border-stone-100">
                    <label className="block text-xs font-semibold text-stone-700">
                      Fotografías del Producto (Supabase Storage)
                    </label>

                    {/* Upload button or URL paste */}
                    <div className="flex flex-col sm:flex-row items-center gap-2">
                      <label className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 bg-rose-50 text-pink-700 border border-pink-200 rounded-xl text-xs font-semibold cursor-pointer hover:bg-rose-100 transition-colors">
                        <Upload className="w-4 h-4" />
                        <span>{uploadingImage ? "Subiendo..." : "Subir Archivo de Imagen"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          disabled={uploadingImage}
                          className="hidden"
                        />
                      </label>

                      <span className="text-stone-400 text-xs">o</span>

                      <div className="flex items-center gap-1 w-full sm:flex-1">
                        <input
                          type="url"
                          placeholder="Pegar URL de imagen..."
                          value={imageUrlInput}
                          onChange={(e) => setImageUrlInput(e.target.value)}
                          className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleAddImageUrl}
                          className="px-3 py-2 bg-stone-800 text-white rounded-xl text-xs font-semibold hover:bg-stone-900"
                        >
                          Añadir
                        </button>
                      </div>
                    </div>

                    {/* Previews */}
                    <div className="flex flex-wrap gap-3 pt-2">
                      {formData.imagenes.map((img, idx) => (
                        <div
                          key={idx}
                          className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 bg-stone-100 group ${
                            img.imagenPrincipal ? "border-pink-600 ring-2 ring-pink-100" : "border-stone-200"
                          }`}
                        >
                          <Image src={img.url} alt="Foto" fill className="object-cover" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                            {!img.imagenPrincipal && (
                              <button
                                type="button"
                                onClick={() => handleSetPrincipalImage(idx)}
                                className="p-1 bg-white text-pink-700 rounded-md text-[10px] font-bold"
                                title="Fijar como principal"
                              >
                                ★
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(idx)}
                              className="p-1 bg-rose-600 text-white rounded-md text-[10px]"
                              title="Eliminar foto"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                          {img.imagenPrincipal && (
                            <span className="absolute bottom-0 inset-x-0 bg-pink-700 text-white text-[9px] text-center font-bold py-0.5">
                              Principal
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Variantes del Producto */}
                  <div className="sm:col-span-2 space-y-3 pt-3 border-t border-stone-100">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="block text-xs font-semibold text-stone-800">
                          Variantes del Producto (Opcional)
                        </label>
                        <p className="text-[11px] text-stone-400">
                          Agrega tonos, aromas o presentaciones con su propio nombre, código, precio e imagen.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddVariant}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 text-purple-800 border border-purple-200 rounded-xl text-xs font-semibold hover:bg-purple-100 transition-colors shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Agregar Variante</span>
                      </button>
                    </div>

                    {formData.variantes.length > 0 && (
                      <div className="space-y-3">
                        <div className="p-3.5 bg-pink-50/70 border border-pink-200 rounded-2xl">
                          <label className="block text-[11px] font-bold text-pink-900 mb-1">
                            Subnombre / Subtítulo del Producto Principal (Opcional)
                          </label>
                          <input
                            type="text"
                            value={formData.subnombre}
                            onChange={(e) =>
                              setFormData({ ...formData, subnombre: e.target.value })
                            }
                            placeholder="Ej: Musa (se mostrará en lugar de 'Original' en las variantes)"
                            className="w-full px-3 py-2 bg-white border border-pink-200 rounded-xl text-xs focus:outline-none focus:border-pink-600"
                          />
                        </div>
                        {formData.variantes.map((variant, vIdx) => (
                          <div
                            key={vIdx}
                            className="p-4 bg-stone-50 border border-stone-200 rounded-2xl space-y-3 relative"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-800">
                                Variante #{vIdx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveVariant(vIdx)}
                                className="text-stone-400 hover:text-rose-600 p-1 rounded-lg"
                                title="Eliminar variante"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                                  Nombre de la Variante *
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={variant.nombre}
                                  onChange={(e) =>
                                    handleUpdateVariant(vIdx, "nombre", e.target.value)
                                  }
                                  placeholder="Ej: Tono Satin Peach"
                                  className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-purple-600"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                                  Código (Opcional)
                                </label>
                                <input
                                  type="text"
                                  value={variant.codigo}
                                  onChange={(e) =>
                                    handleUpdateVariant(vIdx, "codigo", e.target.value)
                                  }
                                  placeholder="Ej: 31751"
                                  className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-purple-600"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                                  Precio (C$) (Opcional)
                                </label>
                                <input
                                  type="number"
                                  step="1"
                                  min="0"
                                  value={variant.precio}
                                  onChange={(e) =>
                                    handleUpdateVariant(vIdx, "precio", e.target.value)
                                  }
                                  placeholder="Hereda precio principal si se deja vacío"
                                  className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-purple-600"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                                  Precio Oferta (C$) (Opcional)
                                </label>
                                <input
                                  type="number"
                                  step="1"
                                  min="0"
                                  value={variant.precioOferta}
                                  onChange={(e) =>
                                    handleUpdateVariant(vIdx, "precioOferta", e.target.value)
                                  }
                                  placeholder="Opcional"
                                  className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-purple-600"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                                  Disponibilidad
                                </label>
                                <select
                                  value={variant.disponibilidad}
                                  onChange={(e) =>
                                    handleUpdateVariant(vIdx, "disponibilidad", e.target.value)
                                  }
                                  className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-purple-600"
                                >
                                  <option value="DISPONIBLE">Disponible</option>
                                  <option value="AGOTADO">Agotado</option>
                                  <option value="SOBRE_PEDIDO">Sobre Pedido</option>
                                </select>
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                                  Imagen de la Variante
                                </label>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="url"
                                    value={variant.imagenUrl}
                                    onChange={(e) =>
                                      handleUpdateVariant(vIdx, "imagenUrl", e.target.value)
                                    }
                                    placeholder="URL o sube imagen..."
                                    className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs focus:outline-none"
                                  />
                                  <label className="px-2.5 py-2 bg-rose-50 hover:bg-rose-100 text-pink-700 border border-pink-200 rounded-xl text-[11px] font-semibold cursor-pointer shrink-0">
                                    <span>
                                      {uploadingVariantIdx === vIdx ? "..." : "Subir"}
                                    </span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={(e) => handleVariantImageUpload(vIdx, e)}
                                      disabled={uploadingVariantIdx === vIdx}
                                      className="hidden"
                                    />
                                  </label>
                                </div>
                                {variant.imagenUrl && (
                                  <div className="mt-2 relative w-14 h-14 rounded-lg overflow-hidden border border-stone-200 bg-white">
                                    <Image
                                      src={variant.imagenUrl}
                                      alt={variant.nombre || "Variante"}
                                      fill
                                      className="object-contain p-1"
                                    />
                                  </div>
                                )}
                              </div>

                              <div className="sm:col-span-2">
                                <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                                  Descripción de la Variante (Opcional)
                                </label>
                                <textarea
                                  rows={2}
                                  value={variant.descripcion}
                                  onChange={(e) =>
                                    handleUpdateVariant(vIdx, "descripcion", e.target.value)
                                  }
                                  placeholder="Si se deja vacío, mostrará la descripción del producto principal..."
                                  className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-purple-600"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                </div>

                {/* Modal Footer */}
                <div className="px-6 py-4 border-t border-stone-100 bg-stone-50/70 flex items-center justify-end gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-stone-600 hover:bg-stone-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-pink-700 hover:bg-pink-800 text-white text-xs font-semibold shadow"
                  >
                    {editingProduct ? "Guardar Cambios" : "Crear Producto"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
