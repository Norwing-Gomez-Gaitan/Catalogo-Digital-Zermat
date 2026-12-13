import { formatPrice } from "./utils";

export const DEFAULT_WHATSAPP = "50588959347";
export const DEFAULT_DISPLAY_PHONE = "8895-9347";

const LEGACY_PLACEHOLDERS = new Set([
  "5215512345678",
  "521234567890",
  "525512345678",
  "1234567890",
]);

/**
 * Normaliza el número para enlaces wa.me (usa código de país 505 de Nicaragua).
 */
export function normalizeWhatsAppNumber(phoneNumber?: string | null): string {
  const digits = (phoneNumber || "").replace(/\D/g, "");
  if (!digits || LEGACY_PLACEHOLDERS.has(digits)) {
    return DEFAULT_WHATSAPP;
  }
  if (digits.length === 8) {
    return `505${digits}`;
  }
  return digits;
}

/**
 * Formatea el número para mostrarlo como texto visible sin prefijo +505 (ej: 8895-9347).
 */
export function formatDisplayPhone(phoneNumber?: string | null): string {
  const digits = (phoneNumber || "").replace(/\D/g, "");
  if (!digits || LEGACY_PLACEHOLDERS.has(digits)) {
    return DEFAULT_DISPLAY_PHONE;
  }
  const localDigits = digits.startsWith("505") && digits.length === 11 ? digits.slice(3) : digits;
  if (localDigits.length === 8) {
    return localDigits.replace(/(\d{4})(\d{4})/, "$1-$2");
  }
  return localDigits || DEFAULT_DISPLAY_PHONE;
}

/**
 * Genera el enlace directo a WhatsApp (wa.me) con codificación URI correcta.
 */
export function buildWhatsAppProductUrl(
  phoneNumber: string,
  product: {
    nombre: string;
    codigo: string;
    precio?: number | string | null;
    precioOferta?: number | string | null;
    descuentoSegundaUnidad?: boolean;
    segundoProductoDescuento?: number | string | null;
    segundoProductoPrecio?: number | string | null;
  },
  customTemplate?: string
): string {
  const cleanPhone = normalizeWhatsAppNumber(phoneNumber);

  const hasNormalPrice =
    product.precio !== null && product.precio !== undefined && !isNaN(Number(product.precio));
  const hasOfferPrice =
    product.precioOferta !== null &&
    product.precioOferta !== undefined &&
    !isNaN(Number(product.precioOferta)) &&
    Number(product.precioOferta) < Number(product.precio || 0);

  const priceLines: string[] = [];
  if (hasOfferPrice && hasNormalPrice) {
    priceLines.push(`Precio normal: ${formatPrice(product.precio)}`);
    priceLines.push(`Precio con descuento: ${formatPrice(product.precioOferta)}`);
  } else if (hasNormalPrice) {
    priceLines.push(`Precio: ${formatPrice(product.precio)}`);
  }

  if (
    product.descuentoSegundaUnidad &&
    hasNormalPrice &&
    ((product.segundoProductoDescuento !== null && product.segundoProductoDescuento !== undefined) ||
      (product.segundoProductoPrecio !== null && product.segundoProductoPrecio !== undefined))
  ) {
    const orig = Number(product.precio) || 0;
    const secondPrice =
      product.segundoProductoPrecio !== null && product.segundoProductoPrecio !== undefined
        ? Number(product.segundoProductoPrecio)
        : Math.round(orig * (1 - (Number(product.segundoProductoDescuento) || 0) / 100));
    const pct =
      product.segundoProductoDescuento !== null && product.segundoProductoDescuento !== undefined
        ? Math.round(Number(product.segundoProductoDescuento))
        : orig > 0
        ? Math.round((1 - secondPrice / orig) * 100)
        : 0;
    priceLines.push(
      `Promoción segunda unidad (${pct}% desc.): De ${formatPrice(orig)} a ${formatPrice(secondPrice)}`
    );
  }

  const priceBlock = priceLines.join("\n");

  let message = "";
  if (customTemplate) {
    message = customTemplate
      .replace(/\[Nombre del producto\]/gi, product.nombre)
      .replace(/\[Código del producto\]/gi, product.codigo)
      .replace(/\{nombre\}/gi, product.nombre)
      .replace(/\{codigo\}/gi, product.codigo);

    if (/\[Precio\]|\{precio\}/i.test(message)) {
      message = message.replace(/\[Precio\]|\{precio\}/gi, priceBlock);
    } else if (priceBlock) {
      if (/(Código:[^\n]*)/i.test(message)) {
        message = message.replace(/(Código:[^\n]*)/i, `$1\n${priceBlock}`);
      } else {
        message = `${message}\n\n${priceBlock}`;
      }
    }
  } else {
    message = `Hola, estoy interesado en el siguiente producto de Promotora Zermat:\n\nProducto: ${product.nombre}\nCódigo: ${product.codigo}${
      priceBlock ? `\n${priceBlock}` : ""
    }\n\n¿Podrían brindarme más información sobre su precio y disponibilidad?`;
  }

  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}

export function buildWhatsAppGeneralUrl(phoneNumber: string, businessName = "Promotora Zermat"): string {
  const cleanPhone = normalizeWhatsAppNumber(phoneNumber);
  const message = `Hola, me comunico desde el catálogo digital de ${businessName}. Me gustaría recibir asesoría e información sobre los productos Zermat.`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
