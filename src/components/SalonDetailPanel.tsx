import { useEffect, useRef } from 'react';
import { Icon } from '@/components/Icon';
import { SalonThumb } from '@/components/SalonThumb';
import { estadoLegible, evaluarHorario, type AhoraLima } from '@/lib/horario';
import { formatoFecha, formatoPrecio } from '@/lib/format';
import { enlaceRuta, enlaceTel, urlFuenteSegura, urlMapaSegura, urlWhatsAppSegura } from '@/lib/url';
import { precioDesde } from '@/lib/mappers';
import type { Salon, SalonService } from '@/types/domain';

type SalonDetailPanelProps = {
  salon: Salon;
  ahora: AhoraLima;
  onCerrar: () => void;
};

/** Dominio legible para citar la fuente sin mostrar la URL completa. */
function nombreFuente(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function precioServicio(servicio: SalonService): { valor: string; nota: string | null } {
  switch (servicio.priceStatus) {
    case 'anunciado':
      return {
        valor: servicio.pricePen !== null ? formatoPrecio(servicio.pricePen) : 'Precio a consultar',
        nota: null,
      };
    case 'promocion_vencida_desde':
      return {
        valor: servicio.pricePen !== null ? formatoPrecio(servicio.pricePen) : 'Precio a consultar',
        nota: 'Promoción vencida',
      };
    case 'paquete_sin_vigencia_confirmada':
      return {
        valor: servicio.pricePen !== null ? formatoPrecio(servicio.pricePen) : 'Precio a consultar',
        nota: 'Paquete sin vigencia confirmada',
      };
    case 'importe_del_anuncio':
      return {
        valor: servicio.pricePen !== null ? formatoPrecio(servicio.pricePen) : 'Precio a consultar',
        nota: 'Importe del anuncio',
      };
    default:
      return { valor: 'Precio a consultar', nota: null };
  }
}

function modalidad(serviceMode: string | null): string | null {
  switch (serviceMode) {
    case 'en_local':
      return 'Atención en local';
    case 'a_domicilio':
      return 'Servicio a domicilio';
    case 'por_consultar':
      return 'Modalidad por consultar';
    default:
      return null;
  }
}

export function SalonDetailPanel({ salon, ahora, onCerrar }: SalonDetailPanelProps) {
  const titulo = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    titulo.current?.focus();
  }, []);

  useEffect(() => {
    const alPresionar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') onCerrar();
    };
    window.addEventListener('keydown', alPresionar);
    return () => window.removeEventListener('keydown', alPresionar);
  }, [onCerrar]);

  const estado = estadoLegible(evaluarHorario(salon.listedHours, ahora));
  const precio = precioDesde(salon);
  const tel = enlaceTel(salon.phone);
  const whatsapp = urlWhatsAppSegura(salon.whatsappUrl);
  const mapa = urlMapaSegura(salon.mapUrl);
  const ruta = enlaceRuta(salon.latitude, salon.longitude);
  const fuentes = salon.sources
    .map(urlFuenteSegura)
    .filter((url): url is string => url !== null);
  const consultado = formatoFecha(salon.sourceCheckedOn);
  const modo = modalidad(salon.serviceMode);

  return (
    <div
      role="region"
      aria-label={`Detalle de ${salon.name}`}
      className="fixed inset-0 z-[1200] flex flex-col overflow-hidden bg-canvas md:bottom-0 md:left-0 md:right-auto md:top-[72px] md:z-40 md:w-[38%] md:min-w-[380px] md:max-w-[500px] md:border-r md:border-line md:shadow-e3"
    >
      <div className="sticky top-0 z-10 flex shrink-0 items-center gap-2 border-b border-line/80 bg-canvas/95 px-3 pb-2.5 pt-[calc(env(safe-area-inset-top,0px)+10px)] backdrop-blur md:py-2.5">
        <button
          type="button"
          onClick={onCerrar}
          className="flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-muted md:h-10 md:w-10"
          aria-label="Cerrar detalle y volver a la lista"
          title="Volver a la lista"
        >
          <Icon name="arrow_back" size={20} />
        </button>
        <span className="text-label-sm uppercase tracking-[0.14em] text-ink-muted">Ficha del establecimiento</span>
      </div>

      <div className="scroll-fino flex-1 overflow-y-auto overscroll-contain">
        <div className="border-b border-line/80 bg-surface px-4 pb-4 pt-4">
          <div className="flex items-start gap-3.5">
            <SalonThumb nombre={salon.name} escala="ficha" className="h-16 w-16" />
            <div className="min-w-0 flex-1">
              <p className="text-label-sm uppercase tracking-[0.12em] text-accent-strong">
                {salon.area ?? 'Iquitos, Loreto'}
              </p>
              <h2
                ref={titulo}
                tabIndex={-1}
                className="mt-0.5 font-display text-[25px] leading-[1.12] tracking-[-0.01em] text-plum focus:outline-none"
              >
                {salon.name}
              </h2>
              <p className="mt-1 text-body-sm text-ink-soft">
                {[salon.address, salon.area].filter(Boolean).join(' · ') || 'Dirección por confirmar'}
              </p>
            </div>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                salon.hasMap ? 'bg-surface-muted text-ink-soft' : 'bg-surface-muted text-ink-muted'
              }`}
            >
              <Icon name={salon.hasMap ? 'location_on' : 'location_off'} size={13} />
              {salon.hasMap ? 'En el mapa' : 'Sin ubicación'}
            </span>

            {estado.tono !== 'desconocido' && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  estado.tono === 'abierto' ? 'bg-success/10 text-success' : 'bg-surface-muted text-ink-soft'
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

            {modo && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-semibold text-ink-soft">
                <Icon name="home" size={13} />
                {modo}
              </span>
            )}
          </div>

          <div className="mt-4 flex items-end justify-between gap-3 rounded-xl border border-line bg-surface-muted/60 px-3.5 py-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">Precio</p>
              <p className={`mt-0.5 text-[17px] font-bold leading-tight ${precio !== null ? 'text-ink' : 'italic text-ink-muted'}`}>
                {precio !== null ? `Desde ${formatoPrecio(precio)}` : 'Precio a consultar'}
              </p>
            </div>
            {estado.detalle && <p className="max-w-[46%] text-right text-[11px] text-ink-muted">{estado.detalle}</p>}
          </div>
        </div>

        <div className="space-y-5 px-4 py-4">
          <section aria-labelledby="detalle-info">
            <h3 id="detalle-info" className="text-label-sm uppercase tracking-[0.14em] text-ink-muted">
              Información
            </h3>

            <dl className="mt-2 divide-y divide-line/80 rounded-xl border border-line bg-surface">
              <div className="flex gap-3 px-3.5 py-3">
                <dt className="flex w-[92px] shrink-0 items-center gap-1.5 text-body-sm text-ink-muted">
                  <Icon name="schedule" size={16} className="text-accent" />
                  Horario
                </dt>
                <dd className="min-w-0 text-body-sm text-ink">
                  {salon.listedHours ?? 'Por consultar con el establecimiento'}
                  {estado.detalle && <span className="mt-0.5 block text-[12px] text-ink-muted">{estado.detalle}</span>}
                </dd>
              </div>

              <div className="flex gap-3 px-3.5 py-3">
                <dt className="flex w-[92px] shrink-0 items-center gap-1.5 text-body-sm text-ink-muted">
                  <Icon name="location_on" size={16} className="text-accent" />
                  Ubicación
                </dt>
                <dd className="min-w-0 text-body-sm text-ink">
                  {[salon.address, salon.area].filter(Boolean).join(', ') || 'Por confirmar'}
                  {salon.locationPrecision === 'referencia_de_directorio' && (
                    <span className="mt-0.5 block text-[12px] text-ink-muted">Referencial, según el directorio.</span>
                  )}
                </dd>
              </div>

              {salon.phone && (
                <div className="flex gap-3 px-3.5 py-3">
                  <dt className="flex w-[92px] shrink-0 items-center gap-1.5 text-body-sm text-ink-muted">
                    <Icon name="call" size={16} className="text-accent" />
                    Teléfono
                  </dt>
                  <dd className="min-w-0 text-body-sm text-ink">
                    {tel ? (
                      <a href={tel} className="underline decoration-line-strong underline-offset-2 hover:text-primary">
                        {salon.phone}
                      </a>
                    ) : (
                      salon.phone
                    )}
                  </dd>
                </div>
              )}

              {salon.notes && (
                <div className="flex gap-3 px-3.5 py-3">
                  <dt className="flex w-[92px] shrink-0 items-start gap-1.5 text-body-sm text-ink-muted">
                    <Icon name="notes" size={16} className="mt-0.5 text-accent" />
                    Notas
                  </dt>
                  <dd className="min-w-0 text-body-sm leading-relaxed text-ink-soft">{salon.notes}</dd>
                </div>
              )}
            </dl>
          </section>

          {salon.services.length > 0 && (
            <section aria-labelledby="detalle-servicios">
              <div className="flex items-baseline justify-between gap-2">
                <h3 id="detalle-servicios" className="text-label-sm uppercase tracking-[0.14em] text-ink-muted">
                  Servicios publicados
                </h3>
                <span className="text-[11px] font-semibold text-ink-muted">{salon.services.length}</span>
              </div>

              <ul className="mt-2 divide-y divide-line/80 rounded-xl border border-line bg-surface">
                {salon.services.map((servicio) => {
                  const detalle = precioServicio(servicio);
                  return (
                    <li key={`${servicio.name}-${servicio.sourceUrl}`} className="px-3.5 py-3">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-label-lg font-semibold leading-snug text-ink">{servicio.name}</p>
                        <p
                          className={`shrink-0 text-label-md ${
                            servicio.pricePen !== null && servicio.priceStatus === 'anunciado'
                              ? 'font-bold text-ink'
                              : 'text-ink-muted'
                          }`}
                        >
                          {detalle.valor}
                        </p>
                      </div>
                      {detalle.nota && (
                        <p className="mt-1 inline-flex rounded-md bg-surface-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-ink-muted">
                          {detalle.nota}
                        </p>
                      )}
                      {servicio.note && <p className="mt-1 text-body-sm text-ink-muted">{servicio.note}</p>}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section aria-labelledby="detalle-acciones">
            <h3 id="detalle-acciones" className="text-label-sm uppercase tracking-[0.14em] text-ink-muted">
              Contacto
            </h3>

            <div className="mt-2 flex flex-wrap gap-2">
              {whatsapp && (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-label-lg font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
                >
                  <Icon name="chat" size={18} />
                  Escribir por WhatsApp
                </a>
              )}
              {tel && (
                <a
                  href={tel}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-line-strong px-3 text-label-md font-semibold text-ink transition-colors hover:bg-surface-muted"
                >
                  <Icon name="call" size={17} />
                  Llamar
                </a>
              )}
              {salon.hasMap && ruta && (
                <a
                  href={ruta}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-line-strong px-3 text-label-md font-semibold text-ink transition-colors hover:bg-surface-muted"
                >
                  <Icon name="directions" size={17} />
                  Cómo llegar
                </a>
              )}
              {!salon.hasMap && mapa && (
                <a
                  href={mapa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-line-strong px-3 text-label-md font-semibold text-ink transition-colors hover:bg-surface-muted"
                >
                  <Icon name="map" size={17} />
                  Ver en Google Maps
                </a>
              )}
            </div>
          </section>
        </div>

        {(consultado || fuentes.length > 0) && (
          <footer className="px-4 pb-6">
            <div className="border-t border-line pt-3 text-[11.5px] leading-relaxed text-ink-muted">
              {consultado && <p>Información consultada el {consultado}.</p>}
              {fuentes.length > 0 && (
                <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1">
                  <span>Fuente{fuentes.length > 1 ? 's' : ''}:</span>
                  {fuentes.slice(0, 3).map((url) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 text-ink underline decoration-line-strong underline-offset-2 hover:text-primary"
                      title={url}
                    >
                      {nombreFuente(url)}
                      <Icon name="open_in_new" size={12} />
                    </a>
                  ))}
                </p>
              )}
            </div>
          </footer>
        )}
      </div>
    </div>
  );
}
