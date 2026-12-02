import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/components/Icon';
import { SearchBar } from '@/components/SearchBar';

type HeaderProps = {
  consulta: string;
  onConsulta: (valor: string) => void;
};

export function Header({ consulta, onConsulta }: HeaderProps) {
  const [aviso, setAviso] = useState<string | null>(null);
  const temporizador = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (temporizador.current !== null) window.clearTimeout(temporizador.current);
    };
  }, []);

  const proximamente = (mensaje: string) => {
    setAviso(mensaje);
    if (temporizador.current !== null) window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => setAviso(null), 2600);
  };

  return (
    <>
      <header className="relative z-30 flex h-14 shrink-0 items-center gap-3 border-b border-line/80 glass-panel px-4 md:h-[72px] md:gap-5 md:px-6">
        <Link
          to="/"
          className="flex shrink-0 items-center rounded-lg py-1"
          aria-label="GLOWLY · Beauty & Discovery Platform · Ir al inicio"
        >
          <img
            src="/brand/glowly-logo-compact.png"
            alt="GLOWLY"
            width={692}
            height={219}
            className="h-7 w-auto md:h-8"
          />
        </Link>

        <div className="ml-1 flex shrink-0 items-center gap-1 md:hidden" aria-label="Ciudad de cobertura: Iquitos, Loreto">
          <Icon name="location_on" size={14} filled className="text-accent" />
          <span className="text-[11.5px] font-semibold text-ink-soft">Iquitos</span>
        </div>

        <div className="hidden min-w-0 flex-1 justify-center md:flex">
          <div className="w-full max-w-[560px]">
            <SearchBar id="busqueda-salones" consulta={consulta} onConsulta={onConsulta} />
          </div>
        </div>

        <div
          className="hidden shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-3 py-2 lg:flex"
          title="Ciudad de cobertura"
          aria-label="Ciudad de cobertura: Iquitos, Loreto"
        >
          <Icon name="location_on" size={17} filled className="text-accent" />
          <span className="text-label-md text-ink">Iquitos</span>
          <span aria-hidden="true" className="h-3 w-px bg-line" />
          <span className="text-label-sm font-semibold uppercase tracking-[0.08em] text-ink-muted">Loreto</span>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1 md:gap-1.5">
          <button
            type="button"
            onClick={() => proximamente('Favoritos llegará próximamente')}
            className="flex h-11 items-center gap-1.5 rounded-full px-2.5 text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink md:h-10 xl:px-3"
            title="Favoritos (próximamente)"
          >
            <Icon name="favorite" size={20} className="text-accent" />
            <span className="hidden text-label-md xl:inline">Favoritos</span>
          </button>

          <button
            type="button"
            onClick={() => proximamente('El panel «Soy un negocio» llegará próximamente')}
            className="hidden h-10 items-center rounded-full border border-line-strong px-4 text-label-md text-ink transition-colors hover:border-primary hover:bg-surface-muted md:inline-flex"
          >
            Soy un negocio
          </button>

          <button
            type="button"
            onClick={() => proximamente('Tu perfil llegará próximamente')}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-line-strong hover:bg-surface-muted md:h-10 md:w-10"
            aria-label="Perfil (próximamente)"
            title="Perfil (próximamente)"
          >
            <Icon name="person" size={20} />
          </button>
        </div>
      </header>

      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed left-1/2 top-[76px] z-[1300] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2"
      >
        {aviso && (
          <div className="animate-sheet-up flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-body-sm font-medium text-primary-foreground shadow-e3">
            <Icon name="info" size={16} className="text-nude" />
            {aviso}
          </div>
        )}
      </div>
    </>
  );
}
