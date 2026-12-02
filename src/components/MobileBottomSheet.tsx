import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import type { Salon } from '@/types/domain';

export type EstadoHoja = 'contraido' | 'intermedio' | 'expandido';

const ALTO_CONTRAIDO = 112;

type MobileBottomSheetProps = {
  estado: EstadoHoja;
  onEstado: (estado: EstadoHoja) => void;
  total: number;
  visibles: number;
  hayFiltros: boolean;
  salonActivo: Salon | null;
  children: ReactNode;
};

/**
 * Panel inferior móvil de tres posiciones (contraído, intermedio, expandido).
 * Se arrastra con puntero/táctil y también se controla con un botón,
 * para que la navegación por teclado no dependa del gesto.
 */
export function MobileBottomSheet({
  estado,
  onEstado,
  total,
  visibles,
  hayFiltros,
  salonActivo,
  children,
}: MobileBottomSheetProps) {
  const contenedor = useRef<HTMLElement>(null);
  const inicio = useRef<{ y: number; visible: number; alto: number } | null>(null);
  const movido = useRef(false);
  const [arrastre, setArrastre] = useState<{ oculto: number; alto: number } | null>(null);

  const altoReal = () => contenedor.current?.getBoundingClientRect().height ?? 1;

  const visibleActual = (alto: number) =>
    estado === 'contraido' ? ALTO_CONTRAIDO : estado === 'intermedio' ? alto * 0.45 : alto;

  const alBajar = (evento: ReactPointerEvent<HTMLDivElement>) => {
    if ((evento.target as HTMLElement).closest('button')) return;
    const alto = altoReal();
    movido.current = false;
    inicio.current = { y: evento.clientY, visible: visibleActual(alto), alto };
    evento.currentTarget.setPointerCapture(evento.pointerId);
  };

  const alMover = (evento: ReactPointerEvent<HTMLDivElement>) => {
    if (!inicio.current) return;
    const desplazamiento = inicio.current.y - evento.clientY;
    if (Math.abs(desplazamiento) > 6) movido.current = true;
    const visible = Math.min(inicio.current.alto, Math.max(ALTO_CONTRAIDO, inicio.current.visible + desplazamiento));
    setArrastre({ oculto: inicio.current.alto - visible, alto: inicio.current.alto });
  };

  const alSoltar = () => {
    if (!inicio.current) return;
    const { alto } = inicio.current;
    const visible = arrastre === null ? inicio.current.visible : alto - arrastre.oculto;

    if (visible > alto * 0.72) onEstado('expandido');
    else if (visible > 200) onEstado('intermedio');
    else onEstado('contraido');

    inicio.current = null;
    setArrastre(null);
  };

  const alTocarResumen = (evento: ReactPointerEvent<HTMLDivElement>) => {
    if ((evento.target as HTMLElement).closest('button')) return;
    if (movido.current) return;
    onEstado(estado === 'contraido' ? 'intermedio' : estado === 'intermedio' ? 'expandido' : 'intermedio');
  };

  const siguiente = () => {
    if (estado === 'contraido') onEstado('intermedio');
    else if (estado === 'intermedio') onEstado('expandido');
    else onEstado('intermedio');
  };

  const etiquetaBoton = estado === 'expandido' ? 'Contraer' : estado === 'intermedio' ? 'Expandir' : 'Ver lista';

  const resumen = salonActivo
    ? salonActivo.name
    : hayFiltros
      ? `${visibles} de ${total} coinciden con tus filtros`
      : 'Desliza para explorar la lista';

  const transformacion =
    arrastre !== null
      ? `translateY(${arrastre.oculto}px)`
      : estado === 'contraido'
        ? `translateY(calc(100% - ${ALTO_CONTRAIDO}px))`
        : estado === 'intermedio'
          ? 'translateY(55%)'
          : 'translateY(0)';

  return (
    <section
      ref={contenedor}
      aria-label="Listado de establecimientos"
      id="hoja-movil"
      style={{
        transform: transformacion,
        transition: arrastre !== null ? 'none' : 'transform 300ms cubic-bezier(0.22, 0.61, 0.36, 1)',
      }}
      className="absolute inset-x-0 bottom-0 z-[1100] flex h-[calc(100%_-_8px)] flex-col overflow-hidden rounded-t-[22px] border-t border-line bg-surface shadow-e4"
    >
      <div
        onPointerDown={alBajar}
        onPointerMove={alMover}
        onPointerUp={alSoltar}
        onPointerCancel={alSoltar}
        onClick={alTocarResumen}
        className="shrink-0 touch-none select-none"
      >
        <div className="flex justify-center pb-1 pt-2.5">
          <span aria-hidden="true" className="h-1.5 w-10 rounded-full bg-line-strong" />
        </div>

        <div className="flex items-center justify-between gap-3 px-4 pb-2.5">
          <div className="min-w-0">
            <p className="text-label-lg font-bold text-ink">
              {visibles} {visibles === 1 ? 'establecimiento' : 'establecimientos'}
            </p>
            <p className="truncate text-[11.5px] text-ink-muted">{resumen}</p>
          </div>

          <button
            type="button"
            onClick={siguiente}
            aria-expanded={estado !== 'contraido'}
            aria-controls="lista-movil"
            className="flex h-11 shrink-0 items-center gap-1 rounded-full border border-line px-3.5 text-label-md font-semibold text-ink-soft transition-colors hover:border-line-strong hover:bg-surface-muted hover:text-ink"
          >
            {etiquetaBoton}
            <Icon name={estado === 'expandido' ? 'expand_more' : 'expand_less'} size={16} />
          </button>
        </div>
      </div>

      <div
        id="lista-movil"
        hidden={estado === 'contraido' && !(arrastre !== null && arrastre.alto - arrastre.oculto > 150)}
        className="scroll-fino min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4"
      >
        {children}

        <p className="pb-safe mt-4 text-center text-[10px] text-ink-muted">
          Datos del mapa ©{' '}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-line-strong underline-offset-2 hover:text-ink"
          >
            OpenStreetMap
          </a>
        </p>
      </div>
    </section>
  );
}
