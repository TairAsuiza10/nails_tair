# GLOWLY

Plataforma para descubrir salones de uñas y pedicure en **Iquitos, Loreto, Perú**. Muestra establecimientos reales, sus servicios y precios, con mapa interactivo y búsqueda.

Los datos provienen de **Supabase** (proyecto `ocwnfnothrgfvnlvdrkw`) en modo **solo lectura**, con las políticas RLS del proyecto. No hay datos de demostración escritos en el código.

---

## Requisitos

- Node.js 20 o superior (probado con Node 24)
- npm 10 o superior

## Puesta en marcha

```bash
npm install
npm run dev
```

La app queda en <http://localhost:5173>.

### Variables de entorno

Crea un archivo `.env` en la raíz (hay una plantilla en `.env.example`):

```dotenv
VITE_SUPABASE_URL=https://<tu-proyecto>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon key pública>
```

Notas:

- Usa **solo** la `anon key` (pública). **Nunca** la `service_role`.
- `.env` está en `.gitignore`; `.env.example` documenta los nombres sin valores.
- Si faltan las variables, la app muestra un aviso en lugar de romperse.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con HMR |
| `npm run build` | Verifica tipos y genera `dist/` |
| `npm run preview` | Sirve la build de producción |
| `npm run typecheck` | Solo verificación de TypeScript |

---

## Estructura

```text
src/
├── components/
│   ├── Header.tsx              # Logo, buscador, ciudad y accesos
│   ├── SearchBar.tsx           # Buscador compartido (escritorio y móvil)
│   ├── FilterChips.tsx         # Chips rápidos y acceso a filtros avanzados
│   ├── AdvancedFilters.tsx     # Precio, servicios y “abierto ahora”
│   ├── SalonList.tsx           # Listado, carga, error y vacío
│   ├── SalonCard.tsx           # Tarjeta de establecimiento
│   ├── SalonThumb.tsx          # Placeholder tipográfico (sin fotos en la base)
│   ├── SalonMap.tsx            # Leaflet + marcadores de marca
│   ├── MapFloatingCard.tsx     # Vista previa sincronizada con el mapa
│   ├── MobileBottomSheet.tsx   # Hoja inferior de tres posiciones
│   ├── SalonDetailPanel.tsx    # Ficha completa del establecimiento
│   └── ConnectionFooter.tsx    # Estado de la conexión con Supabase
├── hooks/
│   ├── useSalones.ts           # Carga única del directorio, servicios y fuentes
│   ├── useFiltros.ts           # Búsqueda (debounce 300 ms), chips y filtros
│   ├── useMediaQuery.ts        # Monta una sola vez el listado de escritorio o móvil
│   └── useAhora.ts             # Hora de Lima que se refresca cada minuto
├── lib/
│   ├── env.ts                  # Lectura y validación de variables de entorno
│   ├── supabase.ts             # Cliente Supabase tipado
│   ├── normalize.ts            # Búsqueda sin acentos ni mayúsculas
│   ├── horario.ts              # Parser conservador de horarios
│   ├── mappers.ts              # Unión de tablas → modelo Salon
│   └── format.ts               # Precios, iniciales y enlaces
├── pages/
│   └── Explorador.tsx          # Ruta `/`: lista + mapa sincronizados
├── styles/
│   └── map.css                 # Tiles atenuados, marcadores y foco del mapa
├── types/
│   ├── database.ts             # Tipos generados desde el esquema real
│   └── domain.ts               # Modelo de dominio: Salon, SalonService…
├── App.tsx                     # Router
├── index.css                   # Tailwind + estilos base y utilidades
└── main.tsx
```

## Datos

Esquema público expuesto por Supabase:

| Objeto | Tipo | Filas |
|---|---|---|
| `pedicure_providers` | tabla | 29 |
| `pedicure_services` | tabla | 33 |
| `pedicure_sources` | tabla | 39 |
| `pedicure_directory` | vista | 29 |
| `pedicure_map` | vista | 3 |

`pedicure_directory` añade `lowest_advertised_price_pen`, calculado solo con servicios cuyo `price_status = 'anunciado'`.

Cobertura real de los datos: 3 de 29 salones tienen coordenadas, 8 tienen horario en texto libre, 12 teléfono, 4 WhatsApp y 3 un precio "desde". **No existen** calificaciones, reseñas ni fotos en la base; por eso la interfaz no los inventa.

### RLS

Las tablas y vistas son legibles con la llave anónima (política `directory_read` con `USING (true)` más `GRANT SELECT` a `anon` y `authenticated`). El esquema `pedicure_internal` no es accesible.

### Regenerar los tipos

`src/types/database.ts` se generó con `generate_typescript_types` del MCP de Supabase. Si el esquema cambia, vuelve a generarlo y reemplaza el archivo completo.

---

## Diseño

Identidad **GLOWLY · Modern Blush**. Los tokens viven en `tailwind.config.js`:

- `porcelain` `#FFF7F8` — fondo principal
- `nude` `#F4DDE5` — fondos secundarios, bordes y rellenos pasivos
- `blush` `#E6A8BE` — detalles y estados suaves
- `berry` `#C66D91` — acentos, anillo de foco y estados activos
- `plum` `#633B53` — textos, isotipo, botones principales y marcadores
- `canvas`, `surface`, `line`, `ink` e `ink-muted` son tokens semánticos.
- `wine`, `rose` y `surface-container-*` se conservan como alias de la paleta.
- `success`, `warning` y `danger` se reservan para estados funcionales.
- Radios: 4 / 8 / 12 / 16 / 24 px y full
- Sombras: `e1`–`e4` con tinte ciruela, según el nivel de elevación
- Tipografía: **Manrope** para la interfaz y **DM Serif Display** para los
  títulos editoriales. Las fuentes se cargan desde Google Fonts en `index.html`.

### Estructura de la experiencia

- Escritorio: panel de resultados (~38 %) + mapa Leaflet (~62 %).
- El encabezado permanece fijo; el listado y la ficha tienen scroll propio.
- Móvil: header compacto, buscador, chips desplazables, mapa y hoja inferior
  con tres posiciones (contraído, intermedio y expandido).
- La ficha del establecimiento abre como panel lateral en escritorio y a
  pantalla completa en móvil. No se creó una ruta nueva para no alterar las
  URLs existentes.

### Criterios de datos

- No se inventan fotografías: los establecimientos sin imagen usan
  `SalonThumb`, un placeholder tipográfico con sus iniciales reales.
- No se inventan precios ni coordenadas. Sin precio se muestra
  **“Precio a consultar”** y sin coordenadas el negocio no aparece en el mapa.
- Los chips se limitan a datos reales: **Todos · Pedicure · A domicilio ·
  Con precio**. No existe el chip “Manicure” porque hoy no hay servicios de
  manicure registrados en la base.

### Contraste

Los botones principales usan ciruela sobre porcelana (≈8.5:1) en lugar de berry sobre blanco (≈3.5:1), que no alcanza AA. Berry queda para acentos, foco visible y elementos gráficos (≥3:1).

## Recursos de marca

```text
public/
├── brand/
│   ├── glowly-logo.png             # lockup completo: símbolo + GLOWLY + descriptor
│   ├── glowly-logo-compact.png     # lockup del header: símbolo + GLOWLY
│   ├── glowly-isotipo.png
│   ├── glowly-logo-dark.png        # versiones para fondos oscuros
│   ├── glowly-logo-compact-dark.png
│   ├── glowly-isotipo-dark.png
│   ├── glowly-favicon.png          # 512 × 512
│   └── glowly-favicon-192.png
├── favicon-32.png
└── apple-touch-icon.png
```

Los PNG se obtuvieron de la lámina de referencia: recorte del lockup, fondo transparente y recoloreado de las versiones oscuras. **No existe un archivo vectorial maestro** en el proyecto; si se dispone del SVG oficial, conviene sustituir estos archivos por la misma ruta para ganar nitidez en tamaños grandes.

## Estado por etapas

- [x] **Etapa 1** — Vite + React + TS + Tailwind, `.env`, cliente Supabase y tipos reales
- [x] **Etapa 2** — Explorador desktop con mapa Leaflet, búsqueda y filtros en cliente
- [x] **Etapa 3** — Ficha de detalle en panel (lateral en escritorio, completa en móvil)
- [x] **Etapa 4** — Hoja inferior móvil de tres posiciones
- [x] **Etapa 5** — Rediseño Modern Blush, estados, accesibilidad y validación

### Rediseño UI/UX en práctica

- Header compacto con el logo oficial intacto, buscador global, ciudad de
  cobertura, favoritos, “Soy un negocio” y perfil.
- Buscador compartido con icono, foco visible, botón para limpiar y debounce de
  300 ms. Resultados y mapa usan la misma fuente de datos.
- Chips reales (**Todos · Pedicure · A domicilio · Con precio**) y filtros
  avanzados de precio, servicio y “abierto ahora”. El chip seleccionado usa
  ciruela con texto porcelana.
- Tarjetas blancas con jerarquía clara, placeholder de iniciales, servicios,
  precio real o “Precio a consultar”, estado de atención y acciones de detalle,
  contacto o ruta según los datos disponibles.
- Mapa OpenStreetMap/Leaflet conservado: marcadores GLOWLY con precio “desde”,
  estado normal/seleccionado, controles de zoom, recentrado y geolocalización.
  Se eliminó el isotipo decorativo de gran tamaño.
- Sincronía lista ↔ mapa: seleccionar una tarjeta resalta y centra su marcador;
  seleccionar un marcador abre la vista previa y resalta la tarjeta.
- Móvil: buscador y chips visibles, mapa interactivo y hoja inferior con gesto
  táctil, botón accesible para cambiar de posición y respeto por áreas seguras.
- Ficha de detalle con servicios, precios, horario, dirección, contacto,
  favoritos pendientes y fuentes documentadas.
- `prefers-reduced-motion` desactiva animaciones; el foco visible usa berry y
  los marcadores del mapa muestran anillo de foco al navegar con teclado.

### Limitaciones conocidas

- La base no contiene fotografías, calificaciones ni reseñas: no se simulan.
- Favoritos, perfil y “Soy un negocio” siguen mostrando **Próximamente** porque
  no existe backend para esas funciones.
- No hay ruta pública `/salon/:id`; el detalle se abre en panel para conservar
  las rutas existentes y el estado de búsqueda/filtros.
- El proyecto no incluye ESLint ni suite de tests; la validación disponible es
  `npm run typecheck` y `npm run build`.

