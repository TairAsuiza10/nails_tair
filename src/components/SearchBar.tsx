import { Icon } from '@/components/Icon';

type SearchBarProps = {
  consulta: string;
  onConsulta: (valor: string) => void;
  /** Identificador único del input (la barra se monta en escritorio y móvil). */
  id: string;
  compacto?: boolean;
};

/**
 * Buscador principal. No contiene lógica de filtrado:
 * solo sincroniza el texto con `useFiltros` (que aplica debounce de 300 ms).
 */
export function SearchBar({ consulta, onConsulta, id, compacto = false }: SearchBarProps) {
  return (
    <div
      role="search"
      aria-label="Buscar establecimientos, servicios o zonas"
      className={`group flex items-center gap-2.5 rounded-full border border-transparent bg-surface-muted px-4 transition-all duration-200 focus-within:border-line-strong focus-within:bg-surface focus-within:shadow-focus ${
        compacto ? 'h-11' : 'h-11 md:h-12 md:px-5'
      }`}
    >
      <Icon
        name="search"
        size={compacto ? 19 : 20}
        className="shrink-0 text-ink-muted transition-colors group-focus-within:text-primary"
      />

      <label htmlFor={id} className="sr-only">
        Buscar establecimientos, servicios o zonas
      </label>
      <input
        id={id}
        type="text"
        value={consulta}
        onChange={(evento) => onConsulta(evento.target.value)}
        placeholder={compacto ? 'Buscar pedicure o zona...' : 'Buscar pedicure, servicio o establecimientos...'}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        className="min-w-0 flex-1 border-none bg-transparent p-0 text-body-md text-ink placeholder:text-ink-muted focus:outline-none focus:ring-0"
      />

      {consulta.length > 0 && (
        <button
          type="button"
          onClick={() => onConsulta('')}
          className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors after:absolute after:-inset-1 after:content-[''] hover:bg-surface-sunken hover:text-ink"
          aria-label="Limpiar búsqueda"
          title="Limpiar búsqueda"
        >
          <Icon name="close" size={16} />
        </button>
      )}
    </div>
  );
}
