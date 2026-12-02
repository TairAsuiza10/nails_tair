import type { MouseEvent as ReactMouseEvent } from 'react';
import { Icon } from '@/components/Icon';
import { SalonThumb } from '@/components/SalonThumb';
import { estadoLegible, evaluarHorario, type AhoraLima } from '@/lib/horario';
import { formatoPrecio } from '@/lib/format';
import { enlaceRuta } from '@/lib/url';
import { enlaceContacto, precioDesde } from '@/lib/mappers';
import type { Salon } from '@/types/domain';

type SalonCardProps = {
  salon: Salon;
  activo: boolean;
  ahora: AhoraLima;
  onResaltar: (salon: Salon) => void;
  onSeleccionar: (salon: Salon) => void;
  onVerDetalles: (salon: Salon) => void;
};

export function SalonCard({
  salon,
  activo,
  ahora,
  onResaltar,
  onSeleccionar,
  onVerDetalles,
}: SalonCardProps) {
  const precio = precioDesde(salon);
  const estado = estadoLegible(evaluarHorario(salon.listedHours, ahora));
  const contacto = enlaceContacto(salon);
  const ruta = enlaceRuta(salon.latitude, salon.longitude);
  const servicios = salon.services.slice(0, 2);
  const restantes = salon.services.length - servicios.length;

  const resaltar = () => {
    if (salon.hasMap) onResaltar(salon);
  };

  const alHacerClic = (evento: ReactMouseEvent<HTMLElement>) => {
    if ((evento.target as HTMLElement).closest('a, button')) return;
    if (salon.hasMap) onSeleccionar(salon);
  };

  return (
    <article
      id={`salon-${salon.id}`}
      aria-labelledby={`salon-nombre-${salon.id}`}
      onMouseEnter={resaltar}
      onFocusCapture={resaltar}
      onClick={alHacerClic}
      className={`group rounded-xl border bg-surface p-3.5 transition-all duration-200 ${
        activo
          ? 'border-primary/70 bg-selected shadow-e2 ring-2 ring-primary/10'
          : 'border-line hover:border-line-strong hover:shadow-e2'
      } ${salon.hasMap ? 'cursor-pointer' : 'border-dashed'}`}
    >
      <div className="flex gap-3">
        <SalonThumb nombre={salon.name} className="h-[78px] w-[78px]" />

        <div className="min-w-0 flex-1">
          <h3
            id={`salon-nombre-${salon.id}`}
            className="line-clamp-2 text-[15.5px] font-bold leading-snug tracking-[-0.01em] text-ink transition-colors group-hover:text-primary"
          >
            {salon.name}
          </h3>

          <p className="mt-1 flex items-start gap-1 text-body-sm text-ink-soft">
            <Icon
              name={salon.hasMap ? 'location_on' : 'location_off'}
              size={14}
              className="mt-[2px] shrink-0 text-ink-muted"
            />
            <span className="line-clamp-2">{salon.address ?? salon.area ?? 'Dirección por confirmar'}</span>
          </p>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {servicios.map((servicio) => (
              <span
                key={servicio.name}
                className="max-w-full truncate rounded-md bg-surface-muted px-2 py-[3px] text-[11px] font-medium text-ink-soft ring-1 ring-inset ring-line/70"
              >
                {servicio.name}
              </span>
            ))}
            {restantes > 0 && (
              <span className="rounded-md bg-surface-muted px-2 py-[3px] text-[11px] font-semibold text-ink-muted ring-1 ring-inset ring-line/70">
                +{restantes}
              </span>
            )}
          </div>

          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] font-medium">
            <span className={`inline-flex items-center gap-1 ${salon.hasMap ? 'text-ink-soft' : 'text-ink-muted'}`}>
              <Icon name={salon.hasMap ? 'map' : 'location_off'} size={13} />
              {salon.hasMap ? 'En el mapa' : 'Sin ubicación'}
            </span>

            {estado.tono !== 'desconocido' && (
              <>
                <span aria-hidden="true" className="h-[3px] w-[3px] rounded-full bg-line-strong" />
                <span
                  className={`inline-flex items-center gap-1 ${
                    estado.tono === 'abierto' ? 'text-success' : 'text-ink-muted'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      estado.tono === 'abierto' ? 'bg-success' : 'bg-ink-muted/60'
                    }`}
                  />
                  {estado.etiqueta}
                  {estado.detalle ? (
                    <span className="font-normal text-ink-muted">· {estado.detalle}</span>
                  ) : null}
                </span>
              </>
            )}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-end justify-between gap-2 border-t border-line/80 pt-3">
        <div className="min-w-0">
          {precio !== null ? (
            <>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                Desde
              </span>
              <span className="block text-[15px] font-bold leading-tight text-ink">{formatoPrecio(precio)}</span>
            </>
          ) : (
            <span className="text-body-sm italic text-ink-muted">Precio a consultar</span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {salon.hasMap && ruta && (
            <a
              href={ruta}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink-soft transition-colors hover:border-line-strong hover:bg-surface-muted hover:text-ink md:h-9 md:w-9"
              aria-label={`Cómo llegar a ${salon.name} en Google Maps`}
              title="Cómo llegar"
            >
              <Icon name="directions" size={17} />
            </a>
          )}

          {!salon.hasMap && contacto && (
            <a
              href={contacto}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center rounded-full border border-line px-3.5 text-label-md font-semibold text-ink-soft transition-colors hover:border-line-strong hover:bg-surface-muted hover:text-ink md:h-9"
              aria-label={`Contactar con ${salon.name}`}
            >
              Contactar
            </a>
          )}

          <button
            type="button"
            onClick={() => onVerDetalles(salon)}
            className="flex h-11 items-center rounded-full bg-primary px-4 text-label-md font-semibold text-primary-foreground transition-colors hover:bg-primary-hover md:h-9 md:px-3.5"
            aria-label={`Ver detalles de ${salon.name}`}
          >
            Ver detalles
          </button>
        </div>
      </div>
    </article>
  );
}
