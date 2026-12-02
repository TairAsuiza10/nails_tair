import { iniciales } from '@/lib/format';

type SalonThumbProps = {
  nombre: string;
  className?: string;
  /** Tamaño tipográfico de las iniciales. */
  escala?: 'tarjeta' | 'ficha';
};

/**
 * Marcador tipográfico para establecimientos sin fotografía.
 * La base de datos no publica imágenes, así que no se simulan fotos:
 * se muestra un bloque de marca con las iniciales reales del negocio.
 */
export function SalonThumb({ nombre, className = '', escala = 'tarjeta' }: SalonThumbProps) {
  return (
    <div
      aria-hidden="true"
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-nude via-[#F8E9EF] to-blush/45 ring-1 ring-inset ring-plum/[0.06] ${className}`}
    >
      <span
        className={`font-display leading-none text-plum ${
          escala === 'ficha' ? 'text-[34px]' : 'text-[24px]'
        }`}
      >
        {iniciales(nombre)}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-6 -right-4 h-14 w-14 rounded-full bg-surface/45 blur-[1px]"
      />
    </div>
  );
}
