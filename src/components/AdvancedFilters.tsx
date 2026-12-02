import { Icon } from '@/components/Icon';
import type { FiltrosAvanzados } from '@/hooks/useFiltros';

type AdvancedFiltersProps = {
  abierto: boolean;
  filtros: FiltrosAvanzados;
  rangoPrecio: { min: number; max: number } | null;
  opcionesServicio: string[];
  totalConHorario: number;
  onCambio: (filtros: FiltrosAvanzados) => void;
  onLimpiar: () => void;
};

function aNumero(valor: string): number | null {
  if (valor.trim() === '') return null;
  const numero = Number(valor);
  return Number.isFinite(numero) && numero >= 0 ? numero : null;
}

export function AdvancedFilters({
  abierto,
  filtros,
  rangoPrecio,
  opcionesServicio,
  totalConHorario,
  onCambio,
  onLimpiar,
}: AdvancedFiltersProps) {
  const alternarServicio = (nombre: string) => {
    const seleccionados = filtros.servicios.includes(nombre)
      ? filtros.servicios.filter((s) => s !== nombre)
      : [...filtros.servicios, nombre];
    onCambio({ ...filtros, servicios: seleccionados });
  };

  return (
    <div
      id="filtros-avanzados"
      hidden={!abierto}
      className="mt-3 rounded-2xl border border-line bg-surface p-3.5 shadow-e1"
    >
      <fieldset>
        <legend className="flex items-center gap-1.5 text-label-sm uppercase tracking-[0.12em] text-ink-muted">
          <Icon name="payments" size={15} className="text-accent" />
          Rango de precio
        </legend>
        <div className="mt-2 flex items-center gap-2">
          <div className="flex-1">
            <label htmlFor="precio-min" className="sr-only">
              Precio mínimo en soles
            </label>
            <input
              id="precio-min"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              value={filtros.precioMin ?? ''}
              onChange={(evento) => onCambio({ ...filtros, precioMin: aNumero(evento.target.value) })}
              placeholder={rangoPrecio ? `S/ ${rangoPrecio.min}` : 'S/ mín.'}
              className="h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-body-sm text-ink placeholder:text-ink-muted/70 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
            />
          </div>
          <span aria-hidden="true" className="text-ink-muted">
            –
          </span>
          <div className="flex-1">
            <label htmlFor="precio-max" className="sr-only">
              Precio máximo en soles
            </label>
            <input
              id="precio-max"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              value={filtros.precioMax ?? ''}
              onChange={(evento) => onCambio({ ...filtros, precioMax: aNumero(evento.target.value) })}
              placeholder={rangoPrecio ? `S/ ${rangoPrecio.max}` : 'S/ máx.'}
              className="h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-body-sm text-ink placeholder:text-ink-muted/70 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
            />
          </div>
        </div>
        <p className="mt-1.5 text-body-sm text-ink-muted">Solo se consideran salones con precio publicado.</p>
      </fieldset>

      <fieldset className="mt-4 border-t border-line pt-3.5">
        <legend className="text-label-sm uppercase tracking-[0.12em] text-ink-muted">
          Servicios publicados
        </legend>
        <div className="scroll-fino mt-2 max-h-52 overflow-y-auto pr-1">
          {opcionesServicio.length === 0 && (
            <p className="px-1 py-1.5 text-body-sm text-ink-muted">Todavía no hay servicios registrados.</p>
          )}
          {opcionesServicio.map((nombre) => (
            <label
              key={nombre}
              className="flex cursor-pointer items-start gap-2.5 rounded-lg px-1.5 py-2 text-body-sm text-ink transition-colors hover:bg-surface-muted"
            >
              <input
                type="checkbox"
                checked={filtros.servicios.includes(nombre)}
                onChange={() => alternarServicio(nombre)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-line-strong accent-plum"
              />
              <span>{nombre}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="mt-2 flex cursor-pointer items-start gap-2.5 rounded-lg border-t border-line px-1.5 pb-1 pt-3.5 transition-colors hover:bg-surface-muted">
        <input
          type="checkbox"
          checked={filtros.abiertoAhora}
          onChange={(evento) => onCambio({ ...filtros, abiertoAhora: evento.target.checked })}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-line-strong accent-plum"
        />
        <span className="text-body-sm text-ink">
          Abierto ahora
          <span className="block text-body-sm text-ink-muted">
            {totalConHorario > 0
              ? `${totalConHorario} salones publican horario`
              : 'Ningún salón publica horario'}
          </span>
        </span>
      </label>

      <button
        type="button"
        onClick={onLimpiar}
        className="mt-3 flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-full border border-line px-3 text-label-md text-ink-soft transition-colors hover:border-line-strong hover:bg-surface-muted hover:text-ink"
      >
        <Icon name="filter_alt_off" size={16} />
        Limpiar filtros
      </button>
    </div>
  );
}
