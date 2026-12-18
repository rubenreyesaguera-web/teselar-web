# 04 · UX/UI · Cómo se ve y se recorre

> Escrito el 2026-12-11. Todo lo de este documento es *(propuesta de Claude)* salvo lo que cita una W; se construye con las
> skills del ADR-111 y la marca manda sobre sus «tics» (Space Grotesk y el cian sobre oscuro se respetan).

## Principios

- **La marca y el sistema de hoy:** los colores, la tipografía y los componentes de la portada y de `/recursos/cuando-algo-falla`
  (cabecera mínima con «Teselar Software», `max-w-5xl`, fondo `#031622`). Ninguna página nueva estrena estilo.
- **Ligera como la portada:** nada de 3D ni animaciones atadas al scroll (ADR-110). Movimiento de Emil: 180-220 ms, solo
  transform y opacidad, nada que deje texto invisible, respeto a «reducir movimiento».
- **Cada página contesta antes de vender:** la entradilla ya responde a lo que se buscó; el bloque de cierre va al final.
- **Medida antes y después**, en cada fase: detector de Impeccable a 1280 y a 390, pantallas de alto en móvil y escritorio, y
  Lighthouse móvil (tres pasadas), como en el ADR-110.

## Franja de pruebas (W6)

Justo bajo el subtítulo y antes de los botones del bloque azul de la portada: una línea con cuatro datos separados por `·`.
En móvil, dos filas de dos; sin iconos en cuadrados ni etiquetas (Impeccable). Texto a 4,5:1 como mínimo. No compite con el
botón: es más pequeña y sin color de acción.

## Bloque de cierre (W8)

- Un componente (`BloqueCierre`) con tres entradas: la pregunta de la página, el idioma y el origen para la reserva.
- Botón principal con el mismo estilo que «Charla gratis · 30 min» de la portada; debajo, pequeño, «¿Prefieres escribir?
  WhatsApp» y la nota.
- La barra fija de contacto del móvil **hoy solo vive en la portada** (`page.tsx`, se enseña pasados 500 px y se oculta
  cuando el formulario está a la vista). Se saca a un componente común para que esté en todas las páginas públicas, y se
  oculta igual cuando el bloque de cierre está a la vista, para no duplicarlo.

## «Trabajos reales» (W5)

- En la portada, después del catálogo y antes de los precios *(su sitio exacto se decide con la captura de pantallas delante)*.
- Una rejilla de cuatro tarjetas: captura arriba (proporción fija, con `width` y `height` para no mover la página), una línea
  debajo y un enlace a su servicio. En móvil, una columna.
- El hueco de Argen no se ve hasta que tenga contenido: el componente lo acepta y, vacío, no pinta nada (nada de «próximamente»).
- Capturas en WebP/AVIF, con `loading="lazy"` y `sizes`; el peso total de la portada no debe pasar de ~450 KB (hoy 364 KB).

## Página de servicio (W9)

Orden: título del servicio y para quién → precio y lo que incluye → lo que no entra → trabajo real que le corresponde →
gremios a los que sirve → preguntas → bloque de cierre. Migas de pan arriba («Inicio › Servicios › Citas que se reservan
solas»).

## Página de gremio

Orden: titular con el problema del gremio en sus palabras → entradilla que contesta → **su ejemplo** (un día con y sin la
pieza) → qué servicios le sirven (enlaces con texto de búsqueda) → trabajo real parecido → su pregunta frecuente y dos más →
bloque de cierre con su pregunta.

## Página de pueblo

Orden: «Teselar en Blanes» con la cercanía real → cómo están sus negocios (cifras agregadas, sin nombrar a nadie) → qué se hace
para ellos (enlaces a gremios y servicios) → idiomas → bloque de cierre.

## Glosario

Índice con los términos agrupados por para qué sirven (atender clientes, organizar el negocio, datos y obligaciones); cada
término con la plantilla de artículo del PRD.

## Navegación

- **Pie de la web:** tres columnas nuevas, «Servicios», «Para tu sector» y «Zona», con todos los enlaces. Es donde los
  buscadores ven la estructura sin cargar el menú.
- **Menú de arriba (cambiado el 18/12, ADR-126 de la bóveda):** ya no son anclas de la portada; es **el recorrido de venta**,
  igual en la portada y en las páginas de servicio, sector, pueblo y glosario: «Para tu sector ▾» (los sectores que existen en
  ese idioma), «Servicios y precios», «Trabajos reales», «Prueba la demo» y el botón «Charla gratis». Cada rótulo, igual al título
  de lo que abre. «¿Por qué elegirme?», «Cómo trabajo» y «Preguntas frecuentes» pasan al pie, con la zona y el glosario.
- **Enlaces de cuerpo:** cada página enlaza hacia arriba a sus servicios (con texto que es una búsqueda real, no «haz clic
  aquí») y de lado a dos páginas hermanas. Ninguna página nueva queda huérfana: se comprueba con un rastreo en la F1 y en cada
  fase.
- **Selector de idioma:** en una página que no existe en inglés (W4), la opción `en` lleva a la portada en inglés, no a un 404.

## Accesibilidad

Un solo `h1` por página; preguntas como `h2`; contraste 4,5:1; capturas con `alt` que dice lo que se ve; foco visible en el
bloque de cierre. Lighthouse en Accesibilidad, Buenas prácticas y SEO a 100, como hoy.
