export const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://catalogo-digital-zermat.onrender.com/api"
).replace(/\/+$/, "");

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  relacionados?: any[];
}

export const api = {
  // Peticiones públicas
  async getPublicConfig(): Promise<any> {
    const res = await fetch(`${API_BASE}/public/configuracion`, { cache: "no-store" });
    const json = await res.json();
    return json.data;
  },

  async getPublicCategories(): Promise<any[]> {
    const res = await fetch(`${API_BASE}/public/categorias`, { cache: "no-store" });
    const json = await res.json();
    return json.data || [];
  },

  async getPublicProducts(params: Record<string, any> = {}): Promise<ApiResponse> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        query.append(key, String(value));
      }
    });

    const res = await fetch(`${API_BASE}/public/productos?${query.toString()}`, {
      cache: "no-store",
    });
    return res.json();
  },

  async getPublicFeatured(): Promise<any[]> {
    const res = await fetch(`${API_BASE}/public/destacados`, { cache: "no-store" });
    const json = await res.json();
    return json.data || [];
  },

  async getPublicProductBySlug(slug: string): Promise<{ producto: any; relacionados: any[] }> {
    const res = await fetch(`${API_BASE}/public/productos/${slug}`, { cache: "no-store" });
    if (!res.ok) throw new Error("Producto no encontrado");
    const json = await res.json();
    return { producto: json.data, relacionados: json.relacionados || [] };
  },

  async getPublicPromotions(): Promise<any[]> {
    const res = await fetch(`${API_BASE}/public/promociones`, { cache: "no-store" });
    const json = await res.json();
    return json.data || [];
  },

  // Peticiones del panel administrativo (con token)
  async adminRequest<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    let token: string | null = null;
    if (typeof window !== "undefined") {
      token = localStorage.getItem("zermat_admin_token");
    }

    const headers: Record<string, string> = {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers as any),
    };

    if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }

    const res = await fetch(`${API_BASE}/admin${endpoint}`, {
      ...options,
      headers,
    });

    const data = await res.json();

    if (!res.ok) {
      if (res.status === 401 && typeof window !== "undefined") {
        localStorage.removeItem("zermat_admin_token");
        localStorage.removeItem("zermat_admin_user");
        window.location.href = "/admin/login";
      }
      throw new Error(data.message || "Error al procesar la solicitud");
    }

    return data;
  },

  // Upload de imagen
  async uploadImage(file: File, folder = "productos"): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    const res = await this.adminRequest<{ url: string }>("/upload/single", {
      method: "POST",
      body: formData,
    });

    return res.data!.url;
  },
};
