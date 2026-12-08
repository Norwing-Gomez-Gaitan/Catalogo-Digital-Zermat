"use client";

import React, { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { buildWhatsAppGeneralUrl, DEFAULT_WHATSAPP } from "@/lib/whatsapp";

interface WhatsAppFloatingButtonProps {
  whatsappNumber?: string;
  businessName?: string;
}

export const WhatsAppFloatingButton: React.FC<WhatsAppFloatingButtonProps> = ({
  whatsappNumber = DEFAULT_WHATSAPP,
  businessName = "Promotora Zermat - Xiomara Gaitán",
}) => {
  const [tooltipVisible, setTooltipVisible] = useState(true);
  const whatsappUrl = buildWhatsAppGeneralUrl(whatsappNumber, businessName);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-end gap-3">
      {/* Tooltip speech bubble */}
      {tooltipVisible && (
        <div className="hidden sm:flex items-center gap-2 bg-white text-stone-800 text-xs font-medium py-2 px-3.5 rounded-2xl shadow-xl border border-rose-100 max-w-xs animate-in fade-in slide-in-from-bottom-2">
          <span>
            ¿Dudas o pedidos? 💬 ¡Escríbeme directo a WhatsApp!
          </span>
          <button
            onClick={() => setTooltipVisible(false)}
            className="text-stone-400 hover:text-stone-600 ml-1 p-0.5"
            aria-label="Cerrar mensaje"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Floating Action Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contactar a la promotora por WhatsApp"
        className="relative group flex items-center justify-center w-14 h-14 bg-gradient-to-tr from-emerald-600 via-green-500 to-emerald-500 text-white rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 ring-4 ring-emerald-100/80"
      >
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-white"></span>
        </span>
        <MessageCircle className="w-7 h-7 fill-white" />
      </a>
    </div>
  );
};
