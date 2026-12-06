/**
 * Genera el enlace directo a WhatsApp (wa.me) con codificación URI correcta.
 */
export function buildWhatsAppProductUrl(
  phoneNumber: string,
  product: {
    nombre: string;
    codigo: string;
    precio?: number | string | null;
  },
  customTemplate?: string
): string {
  // Limpiar número de teléfono (solo dígitos)
  const cleanPhone = phoneNumber.replace(/\D/g, "");

  let message = "";
  if (customTemplate) {
    message = customTemplate
      .replace(/\[Nombre del producto\]/gi, product.nombre)
      .replace(/\[Código del producto\]/gi, product.codigo)
      .replace(/\{nombre\}/gi, product.nombre)
      .replace(/\{codigo\}/gi, product.codigo);
  } else {
    message = `Hola, estoy interesado en el siguiente producto de Promotora Zermat:\n\nProducto: ${product.nombre}\nCódigo: ${product.codigo}\n\n¿Podrían brindarme más información sobre su precio y disponibilidad?`;
  }

  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}

export function buildWhatsAppGeneralUrl(phoneNumber: string, businessName = "Promotora Zermat"): string {
  const cleanPhone = phoneNumber.replace(/\D/g, "");
  const message = `Hola, me comunico desde el catálogo digital de ${businessName}. Me gustaría recibir asesoría e información sobre los productos Zermat.`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
