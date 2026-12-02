import { Icon } from '@/components/Icon';
import { SalonCard } from '@/components/SalonCard';
import type { AhoraLima } from '@/lib/horario';
import type { Salon } from '@/types/domain';
import type { EstadoCarga } from '@/hooks/useSalones';

function SkeletonCard() {
  return (
    <div className="rounded-xl border border-line bg-surface p-3.5" aria-hidden="true">
      <div className="flex gap-3">
        <div className="h-[78px] w-[78px] shrink-0 animate-pulse rounded-xl bg-surface-sunken" />
        <div className="flex-1 space-y-2 py-1">
          <div className="h-3.5 w-3/4 animate-pulse rounded-full bg-surface-sunken" />
          <div className="h-3 w-1/2 animate-pulse rounded-full bg-surface-muted" />
          <div className="flex gap-1.5 pt-1">
            <div className="h-4 w-20 animate-pulse rounded bg-surface-muted" />
            <div className="h-4 w-16 animate-pulse rounded bg-surface-muted" />
          </div>
          <div className="h-3 w-2/5 animate-pulse rounded-full bg-surface-muted" />
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-line/80 pt-3">
        <div className="h-8 w-20 animate-pulse rounded bg-surface-muted" />
        <div className="h-9 w-28 animate-pulse rounded-full bg-surface-sunken" />
      </div>
    </div>
  );
}

function EstadoVacio({ onQuitarFiltros, conFiltros }: { onQuitarFiltros: () => void; conFiltros: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-nude/70 text-plum">
        <Icon name="search_off" size={26} />
      </div>
      <p className="mt-4 font-display text-[22px] leading-tight text-plum">Sin resultados</p>
      <p className="mt-1.5 max-w-[280px] text-body-sm leading-relaxed text-ink-muted">
        {conFiltros
          ? 'Ningún establecimiento coincide con los filtros actuales. Prueba con menos criterios.'
          : 'Todavía no hay establecimientos publicados para mostrar.'}
      </p>
      {conFiltros && (
        <button
          type="button"
          onClick={onQuitarFiltros}
          className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary px-5 text-label-md font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          <Icon name="filter_alt_off" size={17} />
          Quitar filtros
        </button>
      )}
    </div>
  );
}

function EstadoError({ mensaje, onReintentar }: { mensaje: string; onReintentar: () => void }) {
  return (
    <div className="rounded-xl border border-danger/20 bg-danger-soft p-4" role="alert">
      <div className="flex items-start gap-2.5">
        <Icon name="cloud_off" size={20} className="mt-0.5 shrink-0 text-danger" />
        <div>
          <p className="text-label-lg font-bold text-danger">No pudimos cargar los establecimientos</p>
          <p className="mt-1 text-body-sm text-ink-soft">{mensaje}</p>
          <button
            type="button"
            onClick={onReintentar}
            className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-full bg-primary px-4 text-label-md font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            <Icon name="refresh" size={17} />
            Reintentar
          </button>
        </div>
      </div>
    </div>
  );
}

type SalonListProps = {
  estado: EstadoCarga;
  error: string | null;
  resultados: Salon[];
  activoId: string | null;
  ahora: AhoraLima;
  hayFiltros: boolean;
  onResaltar: (salon: Salon) => void;
  onSeleccionar: (salon: Salon) => void;
  onVerDetalles: (salon: Salon) => void;
  onReintentar: () => void;
  onQuitarFiltros: () => void;
};

export function SalonList({
  estado,
  error,
  resultados,
  activoId,
  ahora,
  hayFiltros,
  onResaltar,
  onSeleccionar,
  onVerDetalles,
  onReintentar,
  onQuitarFiltros,
}: SalonListProps) {
  if (estado === 'error') {
    return <EstadoError mensaje={error ?? 'Error de conexión con Supabase.'} onReintentar={onReintentar} />;
  }

  if (estado === 'cargando') {
    return (
      <div className="space-y-2.5" role="status" aria-label="Cargando establecimientos" aria-busy="true">
        {Array.from({ length: 4 }).map((_, indice) => (
          <SkeletonCard key={indice} />
        ))}
        <span className="sr-only">Cargando establecimientos…</span>
      </div>
    );
  }

  if (resultados.length === 0) {
    return <EstadoVacio onQuitarFiltros={onQuitarFiltros} conFiltros={hayFiltros} />;
  }

  return (
    <div className="space-y-2.5">
      {resultados.map((salon) => (
        <SalonCard
          key={salon.id}
          salon={salon}
          activo={activoId === salon.id}
          ahora={ahora}
          onResaltar={onResaltar}
          onSeleccionar={onSeleccionar}
          onVerDetalles={onVerDetalles}
        />
      ))}
    </div>
  );
}
