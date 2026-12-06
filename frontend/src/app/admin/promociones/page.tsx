"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { api } from "@/lib/api";
import {
  Tag,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  Upload,
} from "lucide-react";

export default function AdminPromocionesPage() {
  const [promociones, setPromociones] = useState<any[]>([]);
  const [productos, setProductos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<any | null>(null);

  const [formData, setFormData] = useState({
    titulo: "",
    descripcion: "",
    descuento: "",
    productoId: "",
    imagenBanner: "",
    activo: true,
  });

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    fetchPromociones();
    fetchProductos();
  }, []);

  const fetchPromociones = async () => {
    setLoading(true);
    try {
      const res = await api.adminRequest("/promociones");
      setPromociones(res.data || []);
    } catch (e: any) {
      setFeedback({ type: "error", message: e.message });
    } finally {
      setLoading(false);
    }
  };

  const fetchProductos = async () => {
    try {
      const res = await api.adminRequest("/productos?limit=100");
      setProductos(res.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenCreate = () => {
    setEditingPromo(null);
    setFormData({
      titulo: "",
      descripcion: "",
      descuento: "",
      productoId: "",
      imagenBanner: "",
      activo: true,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (promo: any) => {
    setEditingPromo(promo);
    setFormData({
      titulo: promo.titulo,
      descripcion: promo.descripcion || "",
      descuento: promo.descuento ? String(promo.descuento) : "",
      productoId: promo.productoId || "",
      imagenBanner: promo.imagenBanner || "",
      activo: promo.activo,
    });
    setModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const url = await api.uploadImage(file, "promociones");
      setFormData((prev) => ({ ...prev, imagenBanner: url }));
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
      titulo: formData.titulo.trim(),
      descripcion: formData.descripcion.trim() || null,
      descuento: formData.descuento ? parseFloat(formData.descuento) : null,
      productoId: formData.productoId || null,
      imagenBanner: formData.imagenBanner.trim() || null,
      activo: formData.activo,
    };

    try {
      if (editingPromo) {
        await api.adminRequest(`/promociones/${editingPromo.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setFeedback({ type: "success", message: "Promoción actualizada con éxito" });
      } else {
        await api.adminRequest("/promociones", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setFeedback({ type: "success", message: "Promoción creada exitosamente" });
      }
      setModalOpen(false);
      fetchPromociones();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Error al guardar promoción" });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Deseas eliminar esta promoción?")) return;
    try {
      await api.adminRequest(`/promociones/${id}`, { method: "DELETE" });
      setFeedback({ type: "success", message: "Promoción eliminada correctamente" });
      fetchPromociones();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message });
    }
  };

  return (
    <div>
      <AdminHeader title="Gestión de Promociones" />

      <main className="p-6 sm:p-8 space-y-6">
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

        <div className="flex items-center justify-between">
          <p className="text-xs text-stone-500">
            Crea ofertas especiales, banners publicitarios y descuentos aplicables a tus clientas.
          </p>
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 bg-pink-700 hover:bg-pink-800 text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Promoción</span>
          </button>
        </div>

        {/* Promotions List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {promociones.map((promo) => (
            <div
              key={promo.id}
              className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        promo.activo
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-stone-100 text-stone-500"
                      }`}
                    >
                      {promo.activo ? "Activa" : "Pausada"}
                    </span>
                    {promo.descuento && (
                      <span className="text-xs font-extrabold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
                        {promo.descuento}% OFF
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif text-lg font-bold text-gray-900">{promo.titulo}</h3>
                  <p className="text-xs text-stone-500 line-clamp-2">
                    {promo.descripcion || "Sin descripción"}
                  </p>

                  {promo.producto && (
                    <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-100 text-xs">
                      <span className="text-[10px] text-stone-400 block font-semibold uppercase">
                        Producto Asociado:
                      </span>
                      <span className="font-bold text-stone-800">{promo.producto.nombre}</span>
                      <span className="text-stone-500 font-mono text-[11px] ml-2">
                        ({promo.producto.codigo})
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 border-t border-stone-100 flex items-center justify-end gap-1.5">
                <button
                  onClick={() => handleOpenEdit(promo)}
                  className="p-1.5 text-stone-500 hover:text-pink-700 rounded-lg hover:bg-stone-50"
                  title="Editar"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(promo.id)}
                  className="p-1.5 text-stone-500 hover:text-rose-600 rounded-lg hover:bg-stone-50"
                  title="Eliminar"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {promociones.length === 0 && !loading && (
            <div className="col-span-full py-12 text-center text-stone-400 text-xs">
              No hay promociones registradas actualmente.
            </div>
          )}
        </div>

        {/* Modal Create / Edit Promotion */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="font-serif text-xl font-bold text-gray-900">
                  {editingPromo ? "Editar Promoción" : "Nueva Promoción"}
                </h3>
                <button onClick={() => setModalOpen(false)} className="p-1 text-stone-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Título de la Promoción *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.titulo}
                    onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                    placeholder="Ej: Especial Día de la Madre 20% OFF"
                    className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-pink-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Producto Asociado (Opcional)
                  </label>
                  <select
                    value={formData.productoId}
                    onChange={(e) => setFormData({ ...formData, productoId: e.target.value })}
                    className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-pink-600"
                  >
                    <option value="">Ninguno / Promoción general</option>
                    {productos.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre} ({p.codigo})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      % Descuento
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={formData.descuento}
                      onChange={(e) => setFormData({ ...formData, descuento: e.target.value })}
                      placeholder="20"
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
                      <span>Promoción Activa</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Descripción de la Oferta
                  </label>
                  <textarea
                    rows={3}
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    placeholder="Detalles de la vigencia, condiciones o regalos incluidos..."
                    className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-pink-600"
                  />
                </div>

                <div className="pt-4 border-t border-stone-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600"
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
