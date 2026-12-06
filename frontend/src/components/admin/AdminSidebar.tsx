"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Tag,
  Settings,
  Users,
  LogOut,
  ExternalLink,
  Sparkles,
} from "lucide-react";

export const AdminSidebar: React.FC = () => {
  const pathname = usePathname();
  const { admin, logout } = useAuth();

  const navigation = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Productos", href: "/admin/productos", icon: Package },
    { name: "Categorías", href: "/admin/categorias", icon: FolderTree },
    { name: "Promociones", href: "/admin/promociones", icon: Tag },
    { name: "Configuración Negocio", href: "/admin/configuracion", icon: Settings },
  ];

  return (
    <aside className="w-64 bg-stone-900 text-stone-300 flex flex-col justify-between shrink-0 min-h-screen border-r border-stone-800">
      <div>
        {/* Brand Header */}
        <div className="p-6 border-b border-stone-800 flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-full overflow-hidden border border-pink-400 bg-white shrink-0">
            <Image src="/images/logo-zermat.png" alt="Zermat" fill className="object-cover" />
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="font-serif text-sm font-bold text-white tracking-wider truncate">
              PANEL ZERMAT
            </span>
            <span className="text-[10px] text-pink-400 font-medium truncate">
              Administración
            </span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="p-4 space-y-1.5 text-xs font-medium">
          {navigation.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/admin" && pathname?.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all ${
                  isActive
                    ? "bg-pink-700 text-white font-semibold shadow-md"
                    : "text-stone-400 hover:bg-stone-800 hover:text-white"
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-stone-400"}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User and Footer Actions */}
      <div className="p-4 border-t border-stone-800 space-y-3">
        {/* Go to public site button */}
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-stone-800/80 hover:bg-stone-800 text-xs text-stone-300 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            <span>Ver Catálogo Público</span>
          </span>
          <ExternalLink className="w-3.5 h-3.5 text-stone-400" />
        </Link>

        {/* Admin info & Logout */}
        <div className="flex items-center justify-between pt-2 px-1">
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-white truncate">{admin?.nombre || "Administrador"}</p>
            <p className="text-[10px] text-stone-400 truncate">{admin?.correo}</p>
          </div>
          <button
            onClick={logout}
            className="p-2 text-stone-400 hover:text-rose-400 hover:bg-stone-800 rounded-lg transition-colors"
            title="Cerrar sesión"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
