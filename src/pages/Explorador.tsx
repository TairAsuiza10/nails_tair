import { useCallback, useEffect, useMemo, useRef, useState, lazy, Suspense } from 'react';
import { Header } from '@/components/Header';
import { SearchBar } from '@/components/SearchBar';
import { FilterChips } from '@/components/FilterChips';
import { AdvancedFilters } from '@/components/AdvancedFilters';
import { SalonList } from '@/components/SalonList';
import { MapFloatingCard } from '@/components/MapFloatingCard';
import { SalonDetailPanel } from '@/components/SalonDetailPanel';
import { ConnectionFooter } from '@/components/ConnectionFooter';
import { MobileBottomSheet, type EstadoHoja } from '@/components/MobileBottomSheet';
import { Icon } from '@/components/Icon';
import { useSalones } from '@/hooks/useSalones';
import { useFiltros } from '@/hooks/useFiltros';
import { useAhora } from '@/hooks/useAhora';
import { useEsEscritorio } from '@/hooks/useMediaQuery';
import type { Salon } from '@/types/domain';

// Leaflet solo se descarga cuando hace falta pintar el mapa.
const SalonMap = lazy(() =>
  import('@/components/SalonMap').then((modulo) => ({ default: modulo.SalonMap })),
);

export default function Explorador() {
  const { salones, estado, error, actualizadoEn, recargar } = useSalones();
  const filtros = useFiltros(salones);
  const ahora = useAhora();
  const esEscritorio = useEsEscritorio();

  const [activoId, setActivoId] = useState<string | null>(null);
  const [resaltadoId, setResaltadoId] = useState<string | null>(null);
  const [detalle, setDetalle] = useState<Salon | null>(null);
  const [avanzadosAbiertos, setAvanzadosAbiertos] = useState(false);
  const [estadoHoja, setEstadoHoja] = useState<EstadoHoja>('contraido');
  const contenedorLista = useRef<HTMLDivElement>(null);

  const totales = useMemo(() => {
    const enMapa = salones.filter((s) => s.hasMap).length;
    return { total: salones.length, enMapa, sinMapa: salones.length - enMapa };
  }, [salones]);

  const salonActivo = useMemo(() => {
    const id = resaltadoId ?? activoId;
    return id ? (salones.find((s) => s.id === id) ?? null) : null;
  }, [activoId, resaltadoId, salones]);

  const salonSeleccionado = useMemo(
    () => (activoId ? (filtros.resultados.find((s) => s.id === activoId) ?? null) : null),
    [activoId, filtros.resultados],
  );

  // Si el filtro oculta el salón seleccionado, se limpia la tarjeta flotante.
  useEffect(() => {
    if (activoId && !filtros.resultados.some((s) => s.id === activoId)) {
      setActivoId(null);
    }
  }, [activoId, filtros.resultados]);

  useEffect(() => {
    const alPresionar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape' && !detalle) setActivoId(null);
    };
    window.addEventListener('keydown', alPresionar);
    return () => window.removeEventListener('keydown', alPresionar);
  }, [detalle]);

  const seleccionarDesdeMapa = useCallback(
    (salon: Salon) => {
      if (!salon.hasMap) {
        setDetalle(salon);
        return;
      }
      setActivoId(salon.id);
      setResaltadoId(null);

      // En móvil la hoja se contrae para dejar ver el marcador y la vista previa.
      setEstadoHoja('contraido');

      if (esEscritorio) {
        document
          .getElementById(`salon-${salon.id}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    },
    [esEscritorio],
  );

  const verDetalles = useCallback((salon: Salon) => {
    setDetalle(salon);
    if (salon.hasMap) setActivoId(salon.id);
  }, []);

  const cerrarDetalle = useCallback(() => {
    const id = detalle?.id;
    setDetalle(null);
    if (!id) return;
    window.requestAnimationFrame(() => {
      const tarjeta = document.getElementById(`salon-${id}`);
      const listaMovil = document.getElementById('lista-movil');
      const listaOculta = listaMovil instanceof HTMLElement && listaMovil.hidden;

      if (listaOculta) {
        // En móvil, si la hoja está contraída la tarjeta no es visible:
        // devolvemos el foco al control que permite abrir el listado.
        document
          .getElementById('hoja-movil')
          ?.querySelector<HTMLButtonElement>('button[aria-controls="lista-movil"]')
          ?.focus();
        return;
      }

      tarjeta?.querySelector<HTMLButtonElement>('button[aria-label^="Ver detalles"]')?.focus();
    });
  }, [detalle]);

  const cantidadAvanzados =
    (filtros.avanzados.precioMin !== null || filtros.avanzados.precioMax !== null ? 1 : 0) +
    (filtros.avanzados.servicios.length > 0 ? 1 : 0) +
    (filtros.avanzados.abiertoAhora ? 1 : 0);

  const mostrarVistaPrevia =
    !detalle && salonSeleccionado !== null && salonSeleccionado.hasMap && (esEscritorio || estadoHoja === 'contraido');

  const listado = (
    <SalonList
      estado={estado}
      error={error}
      resultados={filtros.resultados}
      activoId={activoId}
      ahora={ahora}
      hayFiltros={filtros.hayFiltrosActivos}
      onResaltar={(salon) => {
        if (salon.hasMap) setResaltadoId(salon.id);
      }}
      onSeleccionar={seleccionarDesdeMapa}
      onVerDetalles={verDetalles}
      onReintentar={recargar}
      onQuitarFiltros={filtros.limpiarTodo}
    />
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-canvas">
      <Header consulta={filtros.consulta} onConsulta={filtros.setConsulta} />

      {/* Móvil: buscador y filtros siempre visibles bajo el encabezado */}
      {!esEscritorio && (
        <div className="shrink-0 border-b border-line/70 bg-canvas/95 md:hidden">
          <div className="px-4 pb-1.5 pt-2.5">
            <SearchBar id="busqueda-movil" consulta={filtros.consulta} onConsulta={filtros.setConsulta} compacto />
          </div>
          <div className="px-4 pb-2">
            <FilterChips
              chip={filtros.chip}
              onChip={filtros.setChip}
              avanzadosAbiertos={avanzadosAbiertos}
              onToggleAvanzados={() => setAvanzadosAbiertos((valor) => !valor)}
              cantidadAvanzados={cantidadAvanzados}
              variante="barra"
            />
          </div>
          <div className="max-h-[52dvh] overflow-y-auto scroll-fino px-4 pb-2">
            <AdvancedFilters
              abierto={avanzadosAbiertos}
              filtros={filtros.avanzados}
              rangoPrecio={filtros.rangoPrecio}
              opcionesServicio={filtros.opcionesServicio}
              totalConHorario={filtros.totalConHorario}
              onCambio={filtros.setAvanzados}
              onLimpiar={filtros.limpiarAvanzados}
            />
          </div>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        {esEscritorio && (
          <aside
            aria-label="Listado de establecimientos"
            className="relative flex w-[40%] min-w-[380px] max-w-[500px] shrink-0 flex-col border-r border-line bg-canvas lg:w-[38%]"
          >
            <div className="shrink-0 px-4 pb-3 pt-4">
              <p className="flex items-center gap-2 text-label-sm uppercase tracking-[0.16em] text-ink-muted">
                <span aria-hidden="true" className="h-px w-5 bg-accent" />
                Beauty &amp; Discovery
              </p>
              <h1 className="mt-2 font-display text-[26px] leading-[1.15] tracking-[-0.01em] text-plum">
                Encuentra tu próximo salón
              </h1>
              <p className="mt-1 text-body-sm leading-relaxed text-ink-soft">
                Pedicure y cuidado de manos y pies en Iquitos, con servicios y precios reales.
              </p>

              <div className="mt-3 flex items-center justify-between gap-2">
                {estado === 'listo' ? (
                  <p className="flex min-w-0 items-center gap-1.5 text-[12px] font-semibold text-ink-soft">
                    <Icon name="storefront" size={15} className="shrink-0 text-accent" />
                    <span className="truncate">
                      {totales.total} establecimientos
                      <span className="font-normal text-ink-muted"> · {totales.enMapa} en el mapa</span>
                    </span>
                  </p>
                ) : (
                  <span
                    aria-hidden="true"
                    className={`h-[18px] animate-pulse rounded-full bg-surface-sunken ${
                      estado === 'error' ? 'w-[132px] opacity-40' : 'w-[132px]'
                    }`}
                  />
                )}

                {filtros.hayFiltrosActivos && estado === 'listo' && (
                  <button
                    type="button"
                    onClick={filtros.limpiarTodo}
                    className="shrink-0 text-[11.5px] font-semibold text-ink-soft underline decoration-line-strong underline-offset-2 transition-colors hover:text-primary"
                  >
                    Limpiar
                  </button>
                )}
              </div>

              <p
                role="status"
                aria-live="polite"
                className={`mt-0.5 text-[11.5px] ${filtros.hayFiltrosActivos && estado === 'listo' ? 'text-ink-muted' : 'sr-only'}`}
              >
                {filtros.resultados.length} resultados coinciden con tu búsqueda
              </p>

              <div className="mt-2.5">
                <FilterChips
                  chip={filtros.chip}
                  onChip={filtros.setChip}
                  avanzadosAbiertos={avanzadosAbiertos}
                  onToggleAvanzados={() => setAvanzadosAbiertos((valor) => !valor)}
                  cantidadAvanzados={cantidadAvanzados}
                />
              </div>

              <AdvancedFilters
                abierto={avanzadosAbiertos}
                filtros={filtros.avanzados}
                rangoPrecio={filtros.rangoPrecio}
                opcionesServicio={filtros.opcionesServicio}
                totalConHorario={filtros.totalConHorario}
                onCambio={filtros.setAvanzados}
                onLimpiar={filtros.limpiarAvanzados}
              />
            </div>

            <div
              ref={contenedorLista}
              onMouseLeave={() => setResaltadoId(null)}
              className="scroll-fino flex-1 overflow-y-auto px-4 pb-4 pt-1"
            >
              {totales.sinMapa > 0 && estado === 'listo' && (
                <div className="mb-2.5 flex items-start gap-2 rounded-lg border border-line bg-surface-muted/60 px-3 py-2.5 text-[12px] leading-relaxed text-ink-soft">
                  <Icon name="location_off" size={15} className="mt-0.5 shrink-0 text-ink-muted" />
                  <p>
                    <span className="font-semibold text-ink">{totales.sinMapa} establecimientos</span> aún no
                    tienen ubicación en el mapa. Puedes verlos y contactarlos desde esta lista.
                  </p>
                </div>
              )}

              {listado}
            </div>

            <ConnectionFooter estado={estado} actualizadoEn={actualizadoEn} total={totales.total} />
          </aside>
        )}

        <main className="relative min-w-0 flex-1" aria-label="Mapa de establecimientos">
          <Suspense
            fallback={
              <div
                className="flex h-full w-full flex-col items-center justify-center gap-3 bg-surface-muted"
                role="status"
              >
                <img
                  src="/brand/glowly-isotipo.png"
                  alt=""
                  width={300}
                  height={319}
                  className="h-10 w-auto animate-pulse opacity-70"
                />
                <p className="text-label-sm uppercase tracking-[0.16em] text-ink-muted">Cargando mapa</p>
                <span className="sr-only">Cargando mapa…</span>
              </div>
            }
          >
            <SalonMap
              salones={filtros.resultados}
              activo={salonActivo}
              enfocar={salonSeleccionado}
              onSeleccionar={seleccionarDesdeMapa}
            />
          </Suspense>

          {mostrarVistaPrevia && (
            <MapFloatingCard
              salon={salonSeleccionado}
              ahora={ahora}
              onCerrar={() => setActivoId(null)}
              onVerDetalles={verDetalles}
            />
          )}

          {!esEscritorio && (
            <MobileBottomSheet
              estado={estadoHoja}
              onEstado={setEstadoHoja}
              total={totales.total}
              visibles={filtros.resultados.length}
              hayFiltros={filtros.hayFiltrosActivos}
              salonActivo={salonActivo}
            >
              {filtros.hayFiltrosActivos && estado === 'listo' && (
                <div className="mb-2.5 flex items-center justify-between gap-2 pt-1">
                  <p className="text-[11.5px] font-medium text-ink-muted" role="status" aria-live="polite">
                    {filtros.resultados.length} de {totales.total} resultados
                  </p>
                  <button
                    type="button"
                    onClick={filtros.limpiarTodo}
                    className="text-[11.5px] font-semibold text-ink-soft underline decoration-line-strong underline-offset-2 hover:text-primary"
                  >
                    Limpiar filtros
                  </button>
                </div>
              )}

              <div className="pt-1">{listado}</div>
            </MobileBottomSheet>
          )}
        </main>
      </div>

      {detalle && <SalonDetailPanel salon={detalle} ahora={ahora} onCerrar={cerrarDetalle} />}
    </div>
  );
}
