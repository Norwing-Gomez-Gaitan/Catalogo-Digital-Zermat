import React from "react";
import Link from "next/link";
import Image from "next/image";
import { MessageCircle, Phone, Mail, Clock, ShieldCheck, Heart } from "lucide-react";
import { buildWhatsAppGeneralUrl, DEFAULT_WHATSAPP, formatDisplayPhone } from "@/lib/whatsapp";

interface FooterProps {
  config?: any;
}

export const Footer: React.FC<FooterProps> = ({ config }) => {
  const whatsappNumber = config?.whatsapp || DEFAULT_WHATSAPP;
  const businessName = config?.nombreNegocio || "Promotora de Zermat — Xiomara Gaitán";

  return (
    <footer className="bg-gradient-to-b from-stone-900 to-stone-950 text-stone-300 pt-16 pb-12 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 rounded-full overflow-hidden border border-pink-400 bg-white">
                <Image
                  src={config?.logoUrl || "/images/logo-zermat.png"}
                  alt={businessName}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-white tracking-wide">
                  PROMOTORA ZERMAT
                </h3>
                <p className="text-xs text-pink-400 font-medium">Xiomara Gaitán</p>
              </div>
            </div>
            <p className="text-xs text-stone-400 leading-relaxed">
              {config?.descripcion ||
                "Catálogo digital oficial y asesoría personalizada en fragancias, cuidado facial, corporal y cosméticos Zermat."}
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Productos 100% Originales Zermat</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">
              Navegación
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/" className="hover:text-pink-400 transition-colors">
                  Inicio
                </Link>
              </li>
              <li>
                <Link href="/catalogo" className="hover:text-pink-400 transition-colors">
                  Catálogo Completo
                </Link>
              </li>
              <li>
                <Link href="/catalogo?categoria=perfumeria" className="hover:text-pink-400 transition-colors">
                  Fragancias & Perfumería
                </Link>
              </li>
              <li>
                <Link href="/catalogo?categoria=cuidado-personal" className="hover:text-pink-400 transition-colors">
                  Tratamientos & Cuidado de la Piel
                </Link>
              </li>
              <li>
                <Link href="/catalogo?categoria=maquillaje" className="hover:text-pink-400 transition-colors">
                  Cosméticos & Maquillaje
                </Link>
              </li>
              <li>
                <Link href="/promociones" className="hover:text-pink-400 transition-colors">
                  Promociones Especiales
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Attention */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">
              Contacto Directo
            </h4>
            <ul className="space-y-3 text-xs">
              <li className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <a
                  href={buildWhatsAppGeneralUrl(whatsappNumber, businessName)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-400 transition-colors"
                >
                  WhatsApp: {formatDisplayPhone(whatsappNumber)}
                </a>
              </li>
              {config?.telefono && (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-pink-400 shrink-0" />
                  <span>{formatDisplayPhone(config.telefono)}</span>
                </li>
              )}
              {config?.email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-pink-400 shrink-0" />
                  <span>{config.email}</span>
                </li>
              )}
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
                <span>{config?.horarioAtencion || "Lunes a Sábado: 9:00 AM – 8:00 PM"}</span>
              </li>
            </ul>
          </div>

          {/* Order by WhatsApp info */}
          <div className="bg-stone-800/60 p-5 rounded-2xl border border-stone-700/60 flex flex-col justify-between">
            <div>
              <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                ¿Cómo comprar?
              </h4>
              <p className="text-xs text-stone-400 leading-relaxed mb-4">
                Sin necesidad de registrarte, elige tus productos favoritos en este catálogo digital y haz clic en &quot;Consultar por WhatsApp&quot; para realizar tu pedido directo con tu asesora.
              </p>
            </div>
            <a
              href={buildWhatsAppGeneralUrl(whatsappNumber, businessName)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-2.5 px-4 rounded-xl transition-all shadow"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>Escribir por WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-stone-800 text-center text-xs text-stone-400 space-y-2">
          <p>
            © {new Date().getFullYear()} Promotora de Zermat — Xiomara Gaitán. Todos los derechos reservados.
          </p>
          <p className="text-[11px] text-stone-400">
            Catálogo digital de consulta comercial. Las marcas y logotipos de Zermat pertenecen a sus respectivos titulares y se presentan con fines informativos y de distribución autorizada.
          </p>
        </div>
      </div>
    </footer>
  );
};
