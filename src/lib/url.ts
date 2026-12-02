/**
 * Validación centralizada de enlaces externos.
 *
 * Los datos de Supabase son contenido externo: nunca se usan directamente
 * como `href`. Aquí se comprueba el esquema, se rechazan credenciales
 * embebidas y se construyen los enlaces `tel:` y de ruta a partir de datos
 * ya saneados.
 */

const PROTOCOLOS_WEB = new Set(['http:', 'https:']);

/** Hosts de WhatsApp aceptados para `whatsapp_url`. */
const HOSTS_WHATSAPP = new Set([
  'wa.me',
  'wa.link',
  'whatsapp.com',
  'api.whatsapp.com',
  'web.whatsapp.com',
  'chat.whatsapp.com',
]);

/** Hosts de Google Maps aceptados para `map_url`. */
function esHostGoogleMaps(host: string): boolean {
  const limpio = host.toLowerCase().replace(/^www\./, '');
  return (
    limpio === 'google.com' ||
    limpio.endsWith('.google.com') ||
    limpio === 'maps.app.goo.gl' ||
    limpio === 'goo.gl' ||
    limpio === 'g.co'
  );
}

/** Devuelve la URL normalizada si es http(s) y no contiene credenciales. */
export function urlWebSegura(valor: string | null | undefined): string | null {
  if (typeof valor !== 'string') return null;

  const limpio = valor.trim();
  if (!limpio) return null;

  try {
    const url = new URL(limpio);
    if (!PROTOCOLOS_WEB.has(url.protocol)) return null;
    if (url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** Enlace de WhatsApp: http(s) y host de WhatsApp. */
export function urlWhatsAppSegura(valor: string | null | undefined): string | null {
  const url = urlWebSegura(valor);
  if (!url) return null;

  try {
    return HOSTS_WHATSAPP.has(new URL(url).hostname.toLowerCase()) ? url : null;
  } catch {
    return null;
  }
}

/** Enlace de Google Maps: http(s) y host de Google Maps. */
export function urlMapaSegura(valor: string | null | undefined): string | null {
  const url = urlWebSegura(valor);
  if (!url) return null;

  try {
    return esHostGoogleMaps(new URL(url).hostname) ? url : null;
  } catch {
    return null;
  }
}

/** Enlace de fuente editorial: solo web http(s). */
export function urlFuenteSegura(valor: string | null | undefined): string | null {
  return urlWebSegura(valor);
}

/** Teléfono saneado: solo dígitos y un `+` inicial, entre 6 y 15 dígitos. */
export function enlaceTel(telefono: string | null | undefined): string | null {
  if (typeof telefono !== 'string') return null;

  const limpio = telefono.trim().replace(/[^\d+]/g, '');
  if (!limpio) return null;
  if (limpio.indexOf('+') > 0 || (limpio.match(/\+/g)?.length ?? 0) > 1) return null;

  const digitos = limpio.replace(/\D/g, '');
  if (digitos.length < 6 || digitos.length > 15) return null;

  return `tel:${limpio}`;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Enlace de contacto: web http(s), `tel:` saneado o `mailto:` válido.
 * Cualquier otro esquema se rechaza.
 */
export function urlContactoSegura(valor: string | null | undefined): string | null {
  const web = urlWebSegura(valor);
  if (web) return web;
  if (typeof valor !== 'string') return null;

  const limpio = valor.trim();
  const telefono = /^tel:(.*)$/i.exec(limpio);
  if (telefono) return enlaceTel(telefono[1]);

  const correo = /^mailto:([^?\s]+)(?:\?[^\s]*)?$/i.exec(limpio);
  if (correo && EMAIL.test(correo[1])) return `mailto:${correo[1]}`;

  return null;
}

/** Ruta de Google Maps construida solo con coordenadas válidas. */
export function enlaceRuta(
  lat: number | null | undefined,
  lng: number | null | undefined,
): string | null {
  if (typeof lat !== 'number' || typeof lng !== 'number') return null;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;

  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}
