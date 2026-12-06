"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export interface AdminUser {
  id: string;
  nombre: string;
  correo: string;
  rol: "ADMIN" | "SUPERADMIN";
}

interface AuthContextType {
  admin: AdminUser | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (correo: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const savedToken = localStorage.getItem("zermat_admin_token");
    const savedUser = localStorage.getItem("zermat_admin_user");

    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setAdmin(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem("zermat_admin_token");
        localStorage.removeItem("zermat_admin_user");
      }
    }
    setLoading(false);
  }, []);

  const login = async (correo: string, password: string) => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/admin/auth/login`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo, password }),
      }
    );

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.message || "Credenciales inválidas");
    }

    const { token: receivedToken, admin: adminData } = json.data;
    setToken(receivedToken);
    setAdmin(adminData);

    localStorage.setItem("zermat_admin_token", receivedToken);
    localStorage.setItem("zermat_admin_user", JSON.stringify(adminData));

    router.push("/admin");
  };

  const logout = () => {
    setToken(null);
    setAdmin(null);
    localStorage.removeItem("zermat_admin_token");
    localStorage.removeItem("zermat_admin_user");
    router.push("/admin/login");
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        token,
        loading,
        isAuthenticated: !!token,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe ser usado dentro de un AuthProvider");
  }
  return context;
}
