"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { api } from "@/lib/api";
import {
  FolderTree,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  Upload,
} from "lucide-react";

export default function AdminCategoriasPage() {
  const [categorias, setCategorias] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any | null>(null);

  const [formData, setFormData] = useState({
    nombre: "",
    slug: "",
    descripcion: "",
    imagen: "",
    orden: 0,
    activo: true,
  });

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    fetchCategorias();
  }, []);

  const fetchCategorias = async () => {
    setLoading(true);
    try {
      const res = await api.adminRequest("/categorias");
      setCategorias(res.data || []);
    } catch (e: any) {
      setFeedback({ type: "error", message: e.message });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setFormData({
      nombre: "",
      slug: "",
      descripcion: "",
      imagen: "",
      orden: categorias.length + 1,
      activo: true,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (cat: any) => {
    setEditingCategory(cat);
    setFormData({
      nombre: cat.nombre,
      slug: cat.slug,
      descripcion: cat.descripcion || "",
      imagen: cat.imagen || "",
      orden: cat.orden || 0,
      activo: cat.activo,
    });
    setModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const url = await api.uploadImage(file, "categorias");
      setFormData((prev) => ({ ...prev, imagen: url }));
    } catch (err: any) {
      alert(err.message || "Error al subir la imagen");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const payload = {
      nombre: formData.nombre.trim(),
      slug: formData.slug.trim() || undefined,
      descripcion: formData.descripcion.trim() || null,
      imagen: formData.imagen.trim() || null,
      orden: Number(formData.orden) || 0,
      activo: formData.activo,
    };

    try {
      if (editingCategory) {
        await api.adminRequest(`/categorias/${editingCategory.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setFeedback({ type: "success", message: "Categoría actualizada correctamente" });
      } else {
        await api.adminRequest("/categorias", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setFeedback({ type: "success", message: "Categoría creada exitosamente" });
      }
      setModalOpen(false);
      fetchCategorias();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Error al guardar categoría" });
    }
  };

  const handleDelete = async (cat: any) => {
    if (cat._count?.productos > 0) {
      alert(
        `No es posible eliminar "${cat.nombre}" porque tiene ${cat._count.productos} producto(s) asociado(s). Reasigna o elimina los productos primero.`
      );
      return;
    }

    if (!confirm(`¿Estás seguro de eliminar la categoría "${cat.nombre}"?`)) {
      return;
    }

    try {
      await api.adminRequest(`/categorias/${cat.id}`, { method: "DELETE" });
      setFeedback({ type: "success", message: "Categoría eliminada con éxito" });
      fetchCategorias();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Error al eliminar categoría" });
    }
  };

  return (
    <div>
      <AdminHeader title="Gestión de Categorías" />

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
        <div className="flex items-center justify-between">
          <p className="text-xs text-stone-500">
            Administra las categorías principales del catálogo (Perfumería, Cuidado Personal, etc.)
          </p>
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 bg-pink-700 hover:bg-pink-800 text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Categoría</span>
          </button>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categorias.map((cat) => (
            <div
              key={cat.id}
              className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="px-4 pt-3 pb-2 flex items-center justify-between border-b border-stone-100 bg-white">
                  <span className="text-[11px] font-mono text-stone-400">
                    Orden: #{cat.orden}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      cat.activo
                        ? "bg-emerald-500 text-white"
                        : "bg-stone-800 text-stone-200"
                    }`}
                  >
                    {cat.activo ? "Activa" : "Inactiva"}
                  </span>
                </div>

                <div className="relative aspect-[16/10] bg-white p-3 border-b border-stone-100 overflow-hidden">
                  <div className="relative w-full h-full">
                    <Image
                      src={cat.imagen || "/images/logo-zermat.png"}
                      alt={cat.nombre}
                      fill
                      className="object-contain object-center"
                    />
                  </div>
                </div>

                <div className="p-5 space-y-2">
                  <h3 className="font-serif text-lg font-bold text-gray-900">{cat.nombre}</h3>
                  <p className="text-xs text-stone-500 line-clamp-2">
                    {cat.descripcion || "Sin descripción"}
                  </p>
                  <p className="text-[11px] font-semibold text-pink-700">
                    {cat._count?.productos ?? 0} Producto(s) asociados
                  </p>
                </div>
              </div>

              <div className="p-5 pt-0 border-t border-stone-100 flex items-center justify-between mt-3">
                <span className="text-[11px] text-stone-400 font-mono">/{cat.slug}</span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(cat)}
                    className="p-1.5 text-stone-500 hover:text-pink-700 rounded-lg hover:bg-stone-100"
                    title="Editar categoría"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(cat)}
                    className="p-1.5 text-stone-500 hover:text-rose-600 rounded-lg hover:bg-stone-100"
                    title="Eliminar categoría"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Modal Create / Edit Category */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="font-serif text-xl font-bold text-gray-900">
                  {editingCategory ? "Editar Categoría" : "Nueva Categoría"}
                </h3>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1 text-stone-400 hover:text-stone-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Nombre de la Categoría *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    placeholder="Ej: Perfumería"
                    className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-pink-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Slug Personalizado (Opcional)
                  </label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="ej: perfumeria"
                    className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-pink-600 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Descripción
                  </label>
                  <textarea
                    rows={2}
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    placeholder="Breve reseña de la categoría..."
                    className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-pink-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Orden de Presentación
                    </label>
                    <input
                      type="number"
                      value={formData.orden}
                      onChange={(e) => setFormData({ ...formData, orden: parseInt(e.target.value) || 0 })}
                      className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-pink-600"
                    />
                  </div>
                  <div className="flex items-center pt-5">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-stone-700">
                      <input
                        type="checkbox"
                        checked={formData.activo}
                        onChange={(e) => setFormData({ ...formData, activo: e.target.checked })}
                        className="rounded text-pink-700"
                      />
                      <span>Categoría Activa</span>
                    </label>
                  </div>
                </div>

                {/* Imagen */}
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Imagen de Portada
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      placeholder="URL o sube una imagen..."
                      value={formData.imagen}
                      onChange={(e) => setFormData({ ...formData, imagen: e.target.value })}
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none"
                    />
                    <label className="px-3 py-2 bg-stone-100 hover:bg-stone-200 border border-stone-300 rounded-xl text-xs font-semibold cursor-pointer shrink-0">
                      <span>{uploadingImage ? "..." : "Subir"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-pink-700 hover:bg-pink-800 text-white text-xs font-semibold shadow"
                  >
                    Guardar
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
