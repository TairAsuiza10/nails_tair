import { useEffect, useState } from 'react';

/**
 * Observa una media query sin dependencias externas.
 * Se usa para montar una sola vez el listado (panel o hoja móvil),
 * evitando duplicar tarjetas y sus identificadores.
 */
export function useMediaQuery(query: string): boolean {
  const [coincide, setCoincide] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches,
  );

  useEffect(() => {
    const mql = window.matchMedia(query);
    const alCambiar = (evento: MediaQueryListEvent) => setCoincide(evento.matches);

    setCoincide(mql.matches);
    mql.addEventListener('change', alCambiar);
    return () => mql.removeEventListener('change', alCambiar);
  }, [query]);

  return coincide;
}

/** Punto de corte alineado con `md` de Tailwind (768 px). */
export function useEsEscritorio(): boolean {
  return useMediaQuery('(min-width: 768px)');
}
