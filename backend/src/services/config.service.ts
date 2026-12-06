import { prisma } from "../config/prisma.js";

export class ConfigService {
  static async getConfig() {
    let config = await prisma.configuracion.findUnique({
      where: { id: 1 },
    });

    if (!config) {
      config = await prisma.configuracion.create({
        data: {
          id: 1,
          nombreNegocio: "Promotora de Zermat - Xiomara Gaitán",
          logoUrl: "/images/logo-zermat.png",
          whatsapp: "5215512345678",
          mensajeWhatsApp:
            "Hola Xiomara, estoy interesado en el siguiente producto de Promotora Zermat:\n\nProducto: [Nombre del producto]\nCódigo: [Código del producto]\n\n¿Podrías brindarme más información sobre su precio y disponibilidad?",
          bannerUrl: "/images/banner-hero.jpg",
          bannerTitulo: "Elegancia, Belleza & Bienestar",
          bannerSubtitulo:
            "Explora el catálogo digital de cosméticos, perfumería y cuidado personal Zermat con atención y asesoría directa.",
          descripcion:
            "Catálogo digital oficial y asesoría personalizada de Promotora Zermat. Fragancias exclusivas, cuidado de la piel y cosméticos de alta calidad.",
          redesSociales: {
            facebook: "https://facebook.com",
            instagram: "https://instagram.com",
            tiktok: "https://tiktok.com",
          },
          email: "contacto@promotorazermat.com",
          telefono: "+52 55 1234 5678",
          horarioAtencion: "Lunes a Sábado de 9:00 AM a 8:00 PM",
        },
      });
    }

    return config;
  }

  static async updateConfig(data: any) {
    await this.getConfig(); // Asegurar que exista id 1

    return prisma.configuracion.update({
      where: { id: 1 },
      data: {
        ...(data.nombreNegocio && { nombreNegocio: data.nombreNegocio.trim() }),
        ...(data.logoUrl !== undefined && { logoUrl: data.logoUrl }),
        ...(data.whatsapp && { whatsapp: data.whatsapp.replace(/\D/g, "") }),
        ...(data.mensajeWhatsApp && { mensajeWhatsApp: data.mensajeWhatsApp }),
        ...(data.bannerUrl !== undefined && { bannerUrl: data.bannerUrl }),
        ...(data.bannerTitulo !== undefined && { bannerTitulo: data.bannerTitulo }),
        ...(data.bannerSubtitulo !== undefined && { bannerSubtitulo: data.bannerSubtitulo }),
        ...(data.descripcion !== undefined && { descripcion: data.descripcion }),
        ...(data.redesSociales !== undefined && { redesSociales: data.redesSociales }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.telefono !== undefined && { telefono: data.telefono }),
        ...(data.horarioAtencion !== undefined && { horarioAtencion: data.horarioAtencion }),
      },
    });
  }
}
