"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Bell, User, ExternalLink } from "lucide-react";

export const AdminHeader: React.FC<{ title?: string }> = ({ title }) => {
  const { admin } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-stone-200 px-6 sm:px-8 flex items-center justify-between sticky top-0 z-30">
      <div>
        <h1 className="text-lg font-bold text-gray-900">{title || "Panel de Control"}</h1>
      </div>

      <div className="flex items-center gap-4">
        <Link
          href="/"
          target="_blank"
          className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-pink-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-1.5 rounded-full transition-colors"
        >
          <span>Visitar Catálogo</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        <div className="flex items-center gap-2 pl-2 border-l border-stone-200">
          <div className="w-8 h-8 rounded-full bg-pink-100 text-pink-800 flex items-center justify-center font-bold text-xs">
            {admin?.nombre?.charAt(0) || "A"}
          </div>
          <div className="hidden md:block text-left text-xs">
            <span className="font-semibold text-gray-800 block leading-tight">
              {admin?.nombre || "Admin"}
            </span>
            <span className="text-[10px] text-stone-500 capitalize">
              {admin?.rol?.toLowerCase() || "Administrador"}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
