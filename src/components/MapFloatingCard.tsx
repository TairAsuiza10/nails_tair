import { Icon } from '@/components/Icon';
import { estadoLegible, evaluarHorario, type AhoraLima } from '@/lib/horario';
import { formatoPrecio } from '@/lib/format';
import { enlaceRuta, urlWhatsAppSegura } from '@/lib/url';
import { enlaceContacto, precioDesde } from '@/lib/mappers';
import type { Salon } from '@/types/domain';

type MapFloatingCardProps = {
  salon: Salon;
  ahora: AhoraLima;
  onCerrar: () => void;
  onVerDetalles: (salon: Salon) => void;
};

export function MapFloatingCard({ salon, ahora, onCerrar, onVerDetalles }: MapFloatingCardProps) {
  const precio = precioDesde(salon);
  const estado = estadoLegible(evaluarHorario(salon.listedHours, ahora));
  const contacto = enlaceContacto(salon);
  const whatsapp = urlWhatsAppSegura(salon.whatsappUrl);
  const ruta = enlaceRuta(salon.latitude, salon.longitude);
  const servicios = salon.services.slice(0, 2);

  return (
    <div
      role="region"
      aria-label={`Vista previa de ${salon.name}`}
      className="animate-sheet-up absolute bottom-[124px] left-3 right-3 z-[1150] rounded-2xl border border-line bg-surface/95 p-3.5 shadow-e3 backdrop-blur md:bottom-4 md:left-4 md:right-auto md:w-[336px]"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.08em] text-ink-soft">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-berry" />
          En el mapa
        </span>
        <button
          type="button"
          onClick={onCerrar}
          className="-mr-1 -mt-1 flex h-11 w-11 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink md:h-8 md:w-8"
          aria-label="Cerrar vista previa del establecimiento"
        >
          <Icon name="close" size={17} />
        </button>
      </div>

      <h3 className="mt-1.5 line-clamp-2 text-[15.5px] font-bold leading-snug tracking-[-0.01em] text-ink">
        {salon.name}
      </h3>
      <p className="mt-0.5 flex items-center gap-1 text-body-sm text-ink-soft">
        <Icon name="location_on" size={14} className="shrink-0 text-ink-muted" />
        <span className="truncate">
          {[salon.address, salon.area].filter(Boolean).join(' · ') || 'Ubicación referencial'}
        </span>
      </p>

      {servicios.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {servicios.map((servicio) => (
            <span
              key={servicio.name}
              className="max-w-full truncate rounded-md bg-surface-muted px-2 py-[3px] text-[11px] font-medium text-ink-soft ring-1 ring-inset ring-line/70"
            >
              {servicio.name}
            </span>
          ))}
        </div>
      )}

      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-line/80 pt-2.5">
        <span className={`text-label-md ${precio !== null ? 'font-bold text-ink' : 'italic text-ink-muted'}`}>
          {precio !== null ? `Desde ${formatoPrecio(precio)}` : 'Precio a consultar'}
        </span>
        {estado.tono !== 'desconocido' && (
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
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
          </span>
        )}
      </div>

      {estado.detalle && <p className="mt-0.5 text-right text-[11px] text-ink-muted">{estado.detalle}</p>}

      {salon.locationPrecision === 'referencia_de_directorio' && (
        <p className="mt-1 text-[11px] text-ink-muted">Ubicación referencial del directorio.</p>
      )}

      <div className="mt-3 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onVerDetalles(salon)}
          className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-3 text-label-md font-semibold text-primary-foreground transition-colors hover:bg-primary-hover md:h-10"
        >
          Ver detalles
        </button>

        {contacto && (
          <a
            href={contacto}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink-soft transition-colors hover:border-line-strong hover:bg-surface-muted hover:text-ink md:h-10 md:w-10"
            aria-label={`Contactar con ${salon.name}`}
            title="Contactar"
          >
            <Icon name={whatsapp ? 'chat' : 'call'} size={18} />
          </a>
        )}

        {ruta && (
          <a
            href={ruta}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink-soft transition-colors hover:border-line-strong hover:bg-surface-muted hover:text-ink md:h-10 md:w-10"
            aria-label={`Cómo llegar a ${salon.name} en Google Maps`}
            title="Cómo llegar"
          >
            <Icon name="directions" size={18} />
          </a>
        )}
      </div>
    </div>
  );
}
