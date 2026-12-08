"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { api } from "@/lib/api";
import {
  Settings,
  MessageCircle,
  Save,
  CheckCircle2,
  AlertCircle,
  Upload,
  Sparkles,
  Phone,
  Mail,
  Clock,
} from "lucide-react";

export default function AdminConfiguracionPage() {
  const [config, setConfig] = useState<any>({
    nombreNegocio: "",
    logoUrl: "",
    whatsapp: "",
    mensajeWhatsApp: "",
    bannerUrl: "",
    bannerTitulo: "",
    bannerSubtitulo: "",
    descripcion: "",
    email: "",
    telefono: "",
    horarioAtencion: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await api.adminRequest("/configuracion");
      if (res.data) {
        setConfig(res.data);
      }
    } catch (e: any) {
      setFeedback({ type: "error", message: e.message });
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const url = await api.uploadImage(file, "branding");
      setConfig((prev: any) => ({ ...prev, logoUrl: url }));
    } catch (err: any) {
      alert(err.message || "Error al subir logotipo");
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    try {
      const url = await api.uploadImage(file, "branding");
      setConfig((prev: any) => ({ ...prev, bannerUrl: url }));
    } catch (err: any) {
      alert(err.message || "Error al subir imagen de portada");
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      await api.adminRequest("/configuracion", {
        method: "PUT",
        body: JSON.stringify(config),
      });
      setFeedback({
        type: "success",
        message: "¡Configuración comercial actualizada correctamente!",
      });
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err.message || "Error al actualizar configuración",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <AdminHeader title="Configuración de Promotora & WhatsApp" />

      <main className="p-6 sm:p-8 max-w-4xl space-y-6">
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
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Card: WhatsApp Integration Settings */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-sm space-y-5">
            <div className="flex items-center gap-3 border-b border-stone-100 pb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <MessageCircle className="w-5 h-5 fill-current" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-gray-900">
                  Integración Directa con WhatsApp (wa.me)
                </h3>
                <p className="text-xs text-stone-500">
                  Número de atención y plantilla del mensaje generado automáticamente al consultar productos.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Número de WhatsApp de la Promotora (con código de país) *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={config.whatsapp || ""}
                    onChange={(e) => setConfig({ ...config, whatsapp: e.target.value })}
                    placeholder="50588959347"
                    className="w-full pl-10 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono focus:outline-none focus:border-pink-600"
                  />
                </div>
                <p className="text-[11px] text-stone-400 mt-1">
                  Ejemplo Nicaragua: 50588959347 (código de país 505 + 8 dígitos) o 88959347. Sin espacios ni signos +.
                </p>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Plantilla de Mensaje Automático para Productos *
                </label>
                <textarea
                  rows={5}
                  required
                  value={config.mensajeWhatsApp || ""}
                  onChange={(e) => setConfig({ ...config, mensajeWhatsApp: e.target.value })}
                  placeholder="Hola, estoy interesado en el siguiente producto de Promotora Zermat:&#10;&#10;Producto: [Nombre del producto]&#10;Código: [Código del producto]&#10;&#10;¿Podrían brindarme más información sobre su precio y disponibilidad?"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-pink-600 font-sans"
                />
                <p className="text-[11px] text-stone-400 mt-1">
                  Variables dinámicas soportadas: <code className="bg-stone-100 px-1 py-0.5 rounded text-pink-700 font-mono">[Nombre del producto]</code> y <code className="bg-stone-100 px-1 py-0.5 rounded text-pink-700 font-mono">[Código del producto]</code>. Serán reemplazadas automáticamente al hacer clic en el botón de consulta.
                </p>
              </div>
            </div>
          </div>

          {/* Card: Brand Identity */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-sm space-y-5">
            <div className="flex items-center gap-3 border-b border-stone-100 pb-4">
              <div className="w-10 h-10 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-gray-900">
                  Identidad Comercial & Logotipo
                </h3>
                <p className="text-xs text-stone-500">
                  Datos visuales de la promotora mostrados en encabezados y redes.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Nombre Comercial / Título del Negocio *
                </label>
                <input
                  type="text"
                  required
                  value={config.nombreNegocio || ""}
                  onChange={(e) => setConfig({ ...config, nombreNegocio: e.target.value })}
                  placeholder="Promotora de Zermat — Xiomara Gaitán"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-pink-600"
                />
              </div>

              {/* Logotipo */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Logotipo Oficial
                </label>
                <div className="flex items-center gap-3">
                  <div className="relative w-14 h-14 rounded-full overflow-hidden border border-stone-300 bg-white shrink-0">
                    <Image
                      src={config.logoUrl || "/images/logo-zermat.png"}
                      alt="Logo"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <label className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 border border-stone-300 rounded-xl text-xs font-semibold cursor-pointer">
                    <span>{uploadingLogo ? "Subiendo..." : "Cambiar Logo"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Banner Imagen */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Imagen de Portada Principal
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={config.bannerUrl || ""}
                    onChange={(e) => setConfig({ ...config, bannerUrl: e.target.value })}
                    placeholder="URL de imagen de portada..."
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                  />
                  <label className="px-3 py-2 bg-stone-100 hover:bg-stone-200 border border-stone-300 rounded-xl text-xs font-semibold cursor-pointer shrink-0">
                    <span>{uploadingBanner ? "..." : "Subir"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBannerUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Descripción Comercial (Pie de Página & Meta)
                </label>
                <textarea
                  rows={2}
                  value={config.descripcion || ""}
                  onChange={(e) => setConfig({ ...config, descripcion: e.target.value })}
                  className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Correo de Contacto
                </label>
                <input
                  type="email"
                  value={config.email || ""}
                  onChange={(e) => setConfig({ ...config, email: e.target.value })}
                  placeholder="contacto@promotorazermat.com"
                  className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Horario de Atención
                </label>
                <input
                  type="text"
                  value={config.horarioAtencion || ""}
                  onChange={(e) => setConfig({ ...config, horarioAtencion: e.target.value })}
                  placeholder="Lunes a Sábado: 9:00 AM – 8:00 PM"
                  className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 bg-pink-700 hover:bg-pink-800 text-white font-semibold text-sm px-7 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Guardando..." : "Guardar Configuración"}</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
