import { Icon } from '@/components/Icon';
import type { QuickFilterId } from '@/types/domain';

const CHIPS: { id: QuickFilterId; etiqueta: string; icono: string }[] = [
  { id: 'todos', etiqueta: 'Todos', icono: 'apps' },
  { id: 'pedicure', etiqueta: 'Pedicure', icono: 'spa' },
  { id: 'domicilio', etiqueta: 'A domicilio', icono: 'home' },
  { id: 'precio', etiqueta: 'Con precio', icono: 'sell' },
];

type FilterChipsProps = {
  chip: QuickFilterId;
  onChip: (chip: QuickFilterId) => void;
  avanzadosAbiertos: boolean;
  onToggleAvanzados: () => void;
  cantidadAvanzados: number;
  /** `barra` se usa en la experiencia móvil, a sangre y con scroll táctil. */
  variante?: 'panel' | 'barra';
};

export function FilterChips({
  chip,
  onChip,
  avanzadosAbiertos,
  onToggleAvanzados,
  cantidadAvanzados,
  variante = 'panel',
}: FilterChipsProps) {
  const enBarra = variante === 'barra';

  const chips = CHIPS.map((opcion) => {
    const activo = chip === opcion.id;
    return (
      <button
        key={opcion.id}
        type="button"
        aria-pressed={activo}
        onClick={() => onChip(opcion.id)}
        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 text-label-md transition-all duration-150 ${
          enBarra ? 'min-h-[44px]' : 'min-h-[36px]'
        } ${
          activo
            ? 'border-primary bg-primary text-primary-foreground shadow-e1'
            : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink active:bg-surface-muted'
        }`}
      >
        {enBarra && <Icon name={opcion.icono} size={17} />}
        {opcion.etiqueta}
      </button>
    );
  });

  const botonAvanzados = (
    <button
      type="button"
      onClick={onToggleAvanzados}
      aria-expanded={avanzadosAbiertos}
      aria-controls="filtros-avanzados"
      className={`relative flex shrink-0 items-center justify-center rounded-full border transition-colors ${
        enBarra ? 'h-11 w-11' : 'h-9 w-9'
      } ${
        avanzadosAbiertos || cantidadAvanzados > 0
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink'
      }`}
      title="Filtros avanzados"
      aria-label={
        cantidadAvanzados > 0
          ? `Filtros avanzados, ${cantidadAvanzados} activos`
          : 'Abrir filtros avanzados'
      }
    >
      <Icon name="tune" size={18} />
      {cantidadAvanzados > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground ring-2 ring-surface"
        >
          {cantidadAvanzados}
        </span>
      )}
    </button>
  );

  if (enBarra) {
    return (
      <div className="flex min-w-0 items-center gap-2">
        <div
          role="group"
          aria-label="Filtros rápidos"
          className="no-scrollbar -mx-4 flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto px-4 py-1"
        >
          {chips}
        </div>
        {botonAvanzados}
      </div>
    );
  }

  return (
    <div role="group" aria-label="Filtros rápidos" className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
      {chips}
      <span className="ml-auto">{botonAvanzados}</span>
    </div>
  );
}
