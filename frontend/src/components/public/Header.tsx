"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MessageCircle, Menu, X, Search, Sparkles, ShieldCheck } from "lucide-react";
import { buildWhatsAppGeneralUrl, DEFAULT_WHATSAPP } from "@/lib/whatsapp";

interface HeaderProps {
  config?: {
    nombreNegocio?: string;
    logoUrl?: string;
    whatsapp?: string;
  };
  categories?: { id: string; nombre: string; slug: string }[];
}

export const Header: React.FC<HeaderProps> = ({ config, categories = [] }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const whatsappNumber = config?.whatsapp || DEFAULT_WHATSAPP;
  const businessName = config?.nombreNegocio || "Promotora Zermat";

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-rose-100 shadow-sm transition-all">
      {/* Top Banner Notice */}
      <div className="bg-gradient-to-r from-rose-900 via-pink-800 to-rose-900 text-white text-xs py-1.5 px-4 text-center font-medium tracking-wide flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-pink-300" />
        <span>Catálogo Digital Oficial • Asesoría personalizada por WhatsApp</span>
        <span className="hidden sm:inline-block">• Envíos y entregas directas</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-pink-200 shadow-sm group-hover:scale-105 transition-transform">
              <Image
                src={config?.logoUrl || "/images/logo-zermat.png"}
                alt={businessName}
                fill
                className="object-cover"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-xl font-bold tracking-tight text-gray-900 leading-none group-hover:text-pink-700 transition-colors">
                PROMOTORA ZERMAT
              </span>
              <span className="text-xs font-medium text-pink-700 tracking-wider uppercase mt-1">
                Xiomara Gaitán • Catálogo Oficial
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-gray-700">
            <Link href="/" className="hover:text-pink-700 transition-colors">
              Inicio
            </Link>
            <Link href="/catalogo" className="hover:text-pink-700 transition-colors">
              Catálogo Completo
            </Link>
            <Link href="/catalogo?categoria=perfumeria" className="hover:text-pink-700 transition-colors">
              Perfumería
            </Link>
            <Link href="/catalogo?categoria=cuidado-personal" className="hover:text-pink-700 transition-colors">
              Cuidado Personal
            </Link>
            <Link href="/catalogo?categoria=maquillaje" className="hover:text-pink-700 transition-colors">
              Maquillaje
            </Link>
            <Link href="/promociones" className="hover:text-pink-700 text-rose-600 font-semibold transition-colors flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-rose-600 animate-pulse"></span>
              Promociones
            </Link>
          </nav>

          {/* Actions */}
          <div className="hidden sm:flex items-center gap-4">
            <Link
              href="/catalogo"
              className="p-2.5 text-gray-600 hover:text-pink-700 hover:bg-rose-50 rounded-full transition-colors"
              title="Buscar en catálogo"
            >
              <Search className="w-5 h-5" />
            </Link>

            <a
              href={buildWhatsAppGeneralUrl(whatsappNumber, businessName)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold shadow-md hover:shadow-lg transition-all"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>Contactar Asesora</span>
            </a>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center gap-2">
            <a
              href={buildWhatsAppGeneralUrl(whatsappNumber, businessName)}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-full"
            >
              <MessageCircle className="w-6 h-6 fill-emerald-100" />
            </a>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-gray-600 hover:text-gray-900 rounded-lg"
              aria-label="Abrir menú"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-rose-100 bg-white/95 backdrop-blur-md px-4 pt-3 pb-6 space-y-3">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-medium text-gray-800 hover:bg-rose-50 rounded-lg"
          >
            Inicio
          </Link>
          <Link
            href="/catalogo"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-medium text-gray-800 hover:bg-rose-50 rounded-lg"
          >
            Catálogo Completo
          </Link>
          <Link
            href="/catalogo?categoria=perfumeria"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-medium text-gray-800 hover:bg-rose-50 rounded-lg"
          >
            Perfumería
          </Link>
          <Link
            href="/catalogo?categoria=cuidado-personal"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-medium text-gray-800 hover:bg-rose-50 rounded-lg"
          >
            Cuidado Personal
          </Link>
          <Link
            href="/catalogo?categoria=maquillaje"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-medium text-gray-800 hover:bg-rose-50 rounded-lg"
          >
            Maquillaje
          </Link>
          <Link
            href="/promociones"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-semibold text-rose-600 hover:bg-rose-50 rounded-lg"
          >
            Promociones & Descuentos
          </Link>

          <div className="pt-2 border-t border-gray-100">
            <a
              href={buildWhatsAppGeneralUrl(whatsappNumber, businessName)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full bg-emerald-600 text-white py-3 rounded-xl font-semibold shadow"
            >
              <MessageCircle className="w-5 h-5 fill-current" />
              <span>Contactar por WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
