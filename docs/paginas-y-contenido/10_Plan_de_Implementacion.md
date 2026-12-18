# 10 · Plan de implementación

> Escrito el 2026-12-11. Dice **en qué orden se construye, qué se entrega en cada fase y con qué prueba se da por hecha**.
> **Sin duraciones:** se mide la fase 1 y con su medida se estima el resto (norma de estimaciones). Al aprobarlo, se guarda en
> la bóveda y **se construye en otra sesión**.

## Cómo se trabaja cada fase

- **Una fase, una rama y su PR** en `teselar-web`; Rubén mira la vista previa y **fusionar lo aprueba él** (ADR-111, punto 4).
- **Skills (ADR-111):** Taste para la dirección, Impeccable para la limpieza y Emil para el movimiento; **detector de
  Impeccable antes y después**, a 1280 y a 390, y Lighthouse móvil (tres pasadas).
- **Textos:** se escriben con la skill **`textos-teselar`** (ADR-127 de la bóveda: el método de Isra Bravo con las normas de
  Teselar por encima) y las palabras de clientes salen solo del **banco de frases reales** (doc 39 de la bóveda) o de
  Rubén, nunca del ensayo; además, las skills que toquen (`marketing-psychology`, `offers`, `customer-research` para las
  investigaciones) desde el primer borrador; **se le enseñan a Rubén marcados como de Claude**; pasan por el **ensayo**
  (doc 32) antes de publicarse; el catalán, por el corrector de Softcatalà.
- **Cierre:** las cinco puertas del DoD (`dod-5-puertas.md`) más la prueba de la fase **rota sobre una copia** del fichero.
  En la web no hay `verify_dod` (Rubén lo descartó): las puertas son `npm run lint`, `npm test` (`bun test`) y `npm run build`.
- **Producción:** `scripts/en-produccion.sh <ruta> "texto único"` con `curl -L`, sin clics.
- **Tiempo:** hora de inicio y de cierre de cada fase, descontando las esperas de Rubén; `medir-fase.py` al cerrar.

## Fase 0 · Punto de partida

**Entrega:** las medidas de antes, guardadas en `docs/paginas-y-contenido/medidas/AAAA-MM-DD/`.

- Detector de Impeccable (1280 y 390), Lighthouse móvil ×3 y pantallas de alto de la portada.
- Visitas por ruta y reservas por origen del contador (panel en local).
- Comprobar que las skills del ADR-111 siguen instaladas en el repo (sin hook de Impeccable, sin telemetría).

**Lo que hace Rubén:** exportar de Search Console el informe de rendimiento (páginas y consultas, desde el 13/11) y dejarlo en
el Escritorio, o hacerlo guiado.

**Prueba:** los tres ficheros de medida existen y tienen fecha.

## Fase 1 · Lo que convierte a quien ya llega, y las páginas de servicio

**Entrega:** franja de pruebas (W6), bloque de cierre en todas las páginas públicas (W8), barra de contacto del móvil común,
«Trabajos reales» con cuatro trabajos y el hueco de Argen (W5), schema `Person` (W8b), las **10 páginas de servicio** en tres
idiomas con su `Service` (W9), la portada acortada con «Ver qué incluye» a cada página, sitemap y `llms.txt` generados.

Tramos, en orden: (1) componentes comunes y bloque de cierre; (2) franja; (3) capturas y «Trabajos reales»; (4) datos de
servicios y su página; (5) portada acortada; (6) sitemap, `llms.txt` y schema.

**Revisión con `textos-teselar` (15/12; Rubén: «como es poquita cosa y son detalles, vamos a meterlo todo en el plan»).**
Se pasó la skill por los textos en castellano de producción (portada, demo, «Cuando algo falla» y `/c/gis`). Nada grave; entra
todo en esta fase, en el tramo que toca:

- **Errores de hecho**
  - **Tramo 5:** el paso 02 del proceso dice «En la web ves rangos; en la propuesta, la cifra exacta» (de antes de ADR-120,
    commit `3d63f07`, 25/10): casi todo tiene precio cerrado. Se reescribe en los tres idiomas.
  - **Tramo 1:** el pie dice «All rights reserved.» en todos los idiomas (`page.tsx` y `gracias/page.tsx`): va al diccionario
    y se traduce.
- **Lo que más mueve (tramos 4 y 5)**
  - **La portada y las páginas de servicio cuentan lo que vive el cliente, no lo que hace Teselar:** una escena por servicio
    (el martes del instalador, no «avisos, técnicos y partes desde el móvil»). Las frases, de Rubén y del banco; lo que falte,
    `[FALTA: …]` y se le pregunta.
  - **El titular** («IA, automatizaciones y software a medida») no pasa la prueba del logo y empieza por la objeción real «¿Me
    vas a meter IA?»: se decide con el pendiente del 26/12 (titulares desde el problema, ADR-123), que manda sobre este tramo.
  - **«Mi forma de trabajar ya funciona»**, la otra objeción real, se contesta en la portada o en las preguntas frecuentes
    (línea de la web en `07_Pendientes`).
  - **Punto de partida para la portada:** la frase de `/c/gis`, la mejor de la web: «Ordeno los clientes, los avisos y los
    técnicos de empresas de la zona. Lo monto yo, en persona.»
  - **«La Pieza que Encaja»** explica la metáfora antes que al cliente: se queda solo si se reescribe desde su última frase
    («dejes de pasar datos de una a otra a mano»), o se quita.
- **Detalles (en el tramo de la página donde estén)**
  - **Calcos:** «Agendar Cita» y «Agendar una cita / reunión» → «Pedir cita» o «Reservar». Títulos en mayúsculas a la inglesa
    («Catálogo de Servicios», «Métodos de Pago & Condiciones», «Mi Proceso de Trabajo», «Simulador de Retorno de Inversión
    (ROI)»…) → solo la primera en mayúscula.
  - **Lenguaje de folleto:** «Soluciones modulares adaptadas a tu tamaño y presupuesto», «Página única de alto impacto»,
    «Optimización extrema», «Diseño web moderno, responsive», «Panel de administración intuitivo», «filtros dinámicos» y, en el
    simulador, «recursos invisibles que podrías estar reinvirtiendo en el crecimiento real de tu negocio».
  - **Tics:** listas de negaciones («sin intermediarios, sin plantillas y cerca de ti», «Sin coste, sin compromiso y…»), la
    exclamación de «¡Semana de ajustes gratis!» y el rango falso de la Web Esencial («Freelancers, pequeñas empresas,
    profesionales independientes y nuevos emprendedores»).
  - **Contradicción:** «sin plantillas» en «¿Por qué elegirme?» frente a la tienda «sobre una plantilla de Shopify».
  - **Formulario:** «¿Qué deseas hacer?», «Solicitar información general», «pedir información técnica» → como se habla.
  - **Pregunta frecuente «¿Cuánto cuesta una página web?»:** empieza por «Las dos tienen precio cerrado» sin decir cuáles.
- **No se toca:** «Vengo de la empresa», las respuestas honestas de las preguntas frecuentes («si te basta WordPress, te lo
  digo»), lo que no entra dicho por escrito, la demo y el recurso.

**Prueba:** la suite (datos completos por idioma, sin enlaces rotos, sitemap = rutas, `llms.txt` ⊇ sitemap, palabras vetadas, que suman «ves rangos», «All rights reserved» y «Agendar»);
schema validado en las 10 de servicio; `en-produccion.sh` en una ruta por idioma; Impeccable y Lighthouse sin empeorar (Acc.,
BP y SEO a 100; peso de la portada ≤ ~450 KB). **Rota sobre una copia:** un servicio sin su texto en catalán en la copia de
`servicios.ts` → la prueba de datos falla.

**Lo que hace Rubén:** aprobar los textos marcados (franja ya decidida; la línea de cada trabajo; la pregunta del bloque de
cierre de cada página); aprobar la portada acortada con las pantallas delante; enviar el sitemap en Search Console.

**Se mide:** la fase entera y por tramo. **Con esto se estiman las fases 2 a 5 y se escriben aquí.**

### Lo que llevó la fase 1 (medido el 15/12 con `medir-fase.py`)

| Tramo | Mi trabajo | Esperas a Rubén |
|---|---|---|
| 1 a 3 · componentes comunes, franja y «Trabajos reales» | 26 min | 12 min |
| 4 · las diez páginas de servicio (plantilla, datos y pruebas; sin escenas) | 9 min | 6 min |
| 5 · portada y revisión de textos (con la ley del catalán, que se descuenta abajo) | 26 min | 1 h 30 min |
| 6 · sitemap, `llms.txt` y `Person` | 5 min | 1 min |
| Las diez escenas, una a una con Rubén | 14 min | 1 h 10 min |
| Repaso del catalán y el inglés, y el caso de IKEA | 7 min | 15 min |
| Titular, subtítulo, ensayo y la pieza de la ilustración | 17 min | 17 min |
| **Total** | **1 h 44 min** | **4 h 21 min** |

**Descuentos** (hecho aparte de la fase, con su tiempo): las skills `comercial` y `textos-teselar` con los apuntes de Isra,
~4 min; la investigación de la ley del catalán (doc 40), ~6 min; la pregunta del coste del contador y la contraseña del panel,
~1 min. **La fase 1, sin ellos: ~1 h 33 min de trabajo mío y ~4 h 20 min de esperas**, más el cierre (medidas y PR).

**Lo que enseña:** el código es lo de menos (la plantilla de diez páginas, 9 min); lo que lleva tiempo son los textos, y casi
todo es calendario de Rubén decidiendo (las escenas: 14 min míos frente a 1 h 10 min suyos).

### Estimación de las fases 2 a 5 (15/12)

- **Fase 2 · dos gremios:** **~40-50 min míos** (leer el material de la bóveda y las lecciones, ~15 min; la familia de rutas,
  el pie y sus pruebas, ~15 min, como el tramo 4 más el `hreflang` por idioma; los textos de dos gremios, ~10-15 min) y **~1 h
  de calendario de Rubén** para decidir los textos, como las escenas. Base: los tramos 4 y las escenas.
- **Fases 3, 4 y 5: sin base todavía.** Lo que las hace largas, investigar cada gremio en fuentes públicas y repetir los
  escaneos de los pueblos, no se ha medido nunca. Se estiman al medir la investigación del primer gremio de la fase 3; las
  páginas en sí, con lo que mida la fase 2 por gremio.

Los plazos que se den a alguien salen del calendario (las revisiones de Rubén), no de mi tiempo (regla 6 del doc 24).

## Fase 2 · Gremios con material

**Entrega:** **peluquería y estética** (es, ca, en) e **instaladores** (es, ca), con su ejemplo, su pregunta y sus enlaces de
servicio; columna «Para tu sector» en el pie.

**Antes de escribir:** sacar de la bóveda el material (docs 13, 26, 29, 19 y 21) y leer las lecciones de `Lecciones/03_Citas`,
`09_Gestion_a_Medida` y `00_Transversal`.

**Prueba:** la suite; cada gremio enlaza a ≥ 2 servicios y recibe enlace de sus servicios; `hreflang` solo con sus idiomas
(instaladores sin `en`); `/en/sectors/<instaladores>` da 404. **Rota sobre una copia:** se le añade `en` a instaladores sin
texto → la prueba falla.

**Lo que hace Rubén:** aprobar los textos de los dos gremios.

### Lo que llevó la fase 2 (medido el 15/12 con `medir-fase.py`)

**22 min de trabajo mío y 11 min de esperas a Rubén** (23:19-23:51), sin descuentos: por debajo de lo estimado (~40-50 min y
~1 h). El código fue poco, porque la ruta de familias de la F1 ya lo preveía, y los textos se decidieron en diez preguntas
cortas. Seis antes del ensayo: titulares, ejemplos y preguntas propias, más la lista de detalles. Tres después: el precio bajo
cada enlace, la pregunta de los idiomas en peluquería y quién está detrás en el bloque de cierre. Decisiones en la addenda del
15/12 del ADR-126; ensayo en `ensayo/respuestas/Gremios_2026-12-15_respuestas.md` del repo raíz; medidas en
`medidas/2026-12-15-fase-2/`.

**Para estimar las páginas de la F3:** ~10 min míos y ~5 min de Rubén por gremio, con el material ya reunido. Sin contar su
investigación, que sigue sin medir.

## Fase 3 · El resto de gremios

**Entrega:** por cada uno (reformas, talleres, clínicas, inmobiliarias, gestorías), primero **una investigación en fuentes
públicas** (foros del gremio, reseñas, asociaciones; con `customer-research`) guardada en la bóveda con sus enlaces y fecha; y
después su página. Inmobiliarias en es, ca, en; el resto en es, ca.

**Clínicas:** sin dependencia de FisioVAM, que ya no existe como tal (Rubén, 17/12): el producto de citas es `teselar-citas`
(ADR-120), en producción salvo la versión con WhatsApp.

**Prueba:** la de la fase 2 para cada página; cada ejemplo y cada pregunta citan su fuente en la investigación (ninguno
inventado).

**Lo que hace Rubén:** aprobar cada investigación (que el problema le suena) y cada texto.

### Reformas, hecha el 16/12 (medida con `medir-fase.py`)

**Investigación: ~6 min míos** (00:24-00:30; doc 41 de la bóveda). **La página entera, con nueve pasadas del ensayo: ~1 h
13 min míos y ~1 h de esperas a Rubén**, descontados los 2 min de antes de empezar y la noche (01:23-11:20, fuera de la fase).
Lo que la alargó no fue el código (la familia de rutas ya estaba), sino el ensayo: cada ronda de decisiones creaba dudas
nuevas, y el texto acabó cambiando el producto (presupuesto y aviso, una sola automatización de 690 €; la línea a mano y el
IVA; la hoja de Google) y sumando un PDF de ejemplo, la demo con su sector y cinco preguntas propias. Decisiones en la
addenda del 16/12 del ADR-126; ensayo en `ensayo/respuestas/Reformas_2026-12-16_respuestas.md` del repo raíz; medidas en
`medidas/2026-12-16-fase-3/` (Impeccable: solo la tipografía de la marca, en móvil y escritorio, es y ca; Lighthouse móvil:
91-99 de rendimiento y 100 en lo demás, 213 KB).

**Para estimar los otros cuatro gremios:** ~6 min de investigación y **~1 h mía y ~1 h de Rubén por gremio** si el ensayo
va como en reformas; menos si el gremio no obliga a decidir producto (reformas lo hizo porque su pieza era una
automatización nueva en la web).

### Talleres mecánicos, hecha el 16/12

**Investigación: ~5 min míos** (había material: el amigo de Rubén con taller, doc 32). **La página, con cinco pasadas del
ensayo: ~27 min míos y ~40 min de Rubén**, sin una pausa suya de ~40 min. Menos que reformas porque la pieza ya estaba
inventada (la automatización de 690 € y la demo con su sector); lo que añadió producto fue una idea de Rubén (una pieza más un
formulario en vez de la de técnicos, para todo el catálogo: ADR-121). Medidas en `medidas/2026-12-16-fase-3/`: Impeccable, solo
la tipografía de la marca (es y ca, móvil y escritorio); Lighthouse móvil 90-99 de rendimiento y 100 en lo demás, 212 KB.
**Ojo al medir:** con la máquina haciendo otra cosa a la vez salió 75; sin carga, lo mismo que reformas. Se mide sin nada más
corriendo.

### Inmobiliarias, hecha el 16-17/12

**Investigación: ~8 min míos**, y la comprobación de los portales y del alojamiento en las fuentes oficiales (docs 41 y 42 de la
bóveda). **La página, con siete pasadas del ensayo: ~33 min míos y ~2 h 27 min de Rubén**, casi todo decisiones de producto que
salieron al escribirla (portales con su condición, idiomas, el panel propio y el alojamiento; ADR-121). En es, ca y en. Medidas en
`medidas/2026-12-16-fase-3/`: Impeccable, solo la tipografía de la marca (tres idiomas, móvil y escritorio); Lighthouse móvil 97-99
de rendimiento y 100 en lo demás, 179 KB. **Antes de publicar, el catálogo de la Web Inmobiliaria** tiene que decir lo mismo que la
página (pendiente en la bóveda).

### Gestorías, hecha el 17/12

**Investigación: ~6 min míos** (sin ninguna voz de gestor: casi todo de quien vende programas a gestorías), y después la
comprobación de cómo se conectan los programas de contabilidad (a3innuva, Holded, Contasol, Sage, Cegid) y por dónde salen los
correos (Workspace, Microsoft 365, Resend), en el doc 41 de la bóveda. **La página, con cuatro pasadas del ensayo** (la primera cazó
«cerrar el trimestre» en vez de «presentar»). En es y ca. Medidas en `medidas/2026-12-16-fase-3/`: Impeccable, solo la tipografía
de la marca; Lighthouse móvil 97-99 de rendimiento y 100 en lo demás, 179 KB.

### Clínicas, hecha el 18/12

**Investigación: ~4 min míos** (terminada sobre la del 17/12: ninguna voz de fisio de la zona; las cifras de ausencias, todas de
quien vende), aprobada por Rubén con dudas y la opción A en el centro: trabajas solo, no coges el teléfono mientras tratas y el que
no viene te deja la hora vacía. **La página, con ocho pasadas del ensayo** (la séptima y la octava, sin dudas nuevas causadas por el
texto); antes, repaso de las 141 decisiones de `teselar-citas` (salieron el alta de D110, las normas de D88, el correo opcional de
D42 y las agendas de D5 y D9). En es y ca, con el producto de citas y la Web Esencial y el trabajo de reservas. Medidas en
`medidas/2026-12-16-fase-3/`: Impeccable, solo la tipografía de la marca; Lighthouse móvil 98-100 de rendimiento y 100 en lo
demás, 201 KB. Medida (`medir-fase.py`): ~19 min de Claude y ~42 min de Rubén, de 12:59 a 14:01.

## Fase 4 · Pueblos con contenido propio y glosario

**Entrega:** **Lloret de Mar, Blanes y Tossa de Mar** (es, ca, en; W3b), con cifras agregadas y de la misma fecha; el
**glosario** con ~15 términos (es, ca) y su índice; columna «Zona» en el pie.

**Antes de escribir:** repetir los escaneos de los tres pueblos (W3b), con el método de los docs 19 y 21; comprobar en la AEAT los
plazos de Verifactu el mismo día.

**Prueba:** la suite; cada término enlaza a ≥ 1 servicio y a 2 términos; ningún nombre de negocio en las páginas de pueblo
(prueba con la lista de los escaneos); fuentes con fecha en los términos legales.

**Lo que hace Rubén:** aprobar la lista de términos y los textos.

### Lo que llevó la fase 4 (18/12, medido con `medir-fase.py`)

**~1 h 06 min míos y ~1 h 13 min de Rubén** (14:21-20:09), descontados: Verifactu en TesS y `llms.txt`, que salió al comprobar
los plazos y fue en su PR aparte (#74), ~12 min míos; Bing y el permiso de Argen, ~2 min; y una pausa de Rubén de 3 h 15 min
(16:02-19:17). Sin descontar los descuentos, `medir-fase.py` da 1 h 20 min y 4 h 28 min.

- **Escaneos de los tres pueblos (W3b):** 379 fichas en ~30 min de reloj, casi todo esperando a Maps. **Abiertas de cuatro en
  cuatro sin pausa, un tercio no carga** (126): en tandas de 25 con 20 s entre tandas, 0 errores. Cifras con 30 reseñas o más,
  sin web propia ni reserva en la ficha: Lloret 44 de 89, Blanes 48 de 89, Tossa 6 de 10 (18/12). No se comparan con
  septiembre: desde el 16/10 un Instagram ya no cuenta como web. Con el Idescat, contenido propio de cada pueblo.
- **Pueblos:** cuatro pasadas del ensayo; **glosario:** cinco y un ensayo corto de la voz, que llevó a separar lo que ofrece
  Teselar en un recuadro «Cómo lo hago yo». Lo que más tiempo llevó fueron los textos y lo legal (Verifactu, factura
  electrónica), no el código, que reutilizó la ruta de familias.
- **Prueba de nombres con huellas sha256** de los 1.083 nombres de los escaneos, sin ninguno legible en el repo; saltó con dos
  etiquetas de Maps que no son negocios («Lloret de Mar», «Trabajo»), permitidas con su porqué.
- Medidas en `medidas/2026-12-18-fase-4/`: Impeccable, solo la tipografía de la marca (pueblos y glosario, es, ca y en, móvil y
  escritorio); Lighthouse móvil en local 99-100 de rendimiento y 100 en lo demás, 178-180 KB.

**Para estimar la fase 5:** el escaneo de un pueblo, ~10 min de reloj en tandas; su página, menos que una de la F4 porque la
plantilla y el ensayo ya están. Sin base para la investigación de qué pueblos tienen contenido propio.

## Fase 5 · Pueblos a 15 km

**Entrega:** la lista de pueblos a 15 km en línea recta desde Lloret, calculada con coordenadas (no a ojo), con la
investigación de cada uno; página solo para los que tengan contenido propio.

**Prueba:** la de la fase 4 por página.

**Lo que hace Rubén:** decir si la distancia es en línea recta o por carretera (si no dice nada, línea recta) y aprobar cada
página.

## Después: medir (Operación)

A las 4 y a las 8 semanas de la F2, Search Console por página: partir gremios (W2), términos nuevos (W7), inglés para un gremio
(09_Operacion).

## Trazabilidad

| Requisito o decisión | Fase |
|---|---|
| W1 · todo, por fases, primero lo que convierte | Orden de F1-F5 |
| W2 · siete gremios agrupados; partir solo con datos | F2, F3; Operación |
| W3 · Lloret y Blanes; investigación a 15 km | F4, F5 |
| W3b · Tossa en la F4, escaneos de los tres repetidos | F4 |
| W4 · idiomas por página | F1 (servicios ×3), F2-F5 |
| W5 · «Trabajos reales» con hueco de Argen | F1; Argen cuando conteste |
| W6 · franja | F1 |
| W7 · glosario C ampliada | F4; Operación |
| W8 · bloque de cierre | F1 (y cada página nueva) |
| W8b · `Person` sin perfiles personales | F1 |
| W9 · 10 páginas de servicio, portada acortada | F1 |
| Idea 4 bigseo · enlaces de cuerpo a servicios | F2-F4 (pruebas de enlaces) |
| Idea 7 bigseo · `llms.txt` por secciones | F1, generado; cada fase |
| Idea 8 bigseo · `Service` y `Person` | F1 |
| Idea 9 bigseo · plantillas de artículo y caso | F1 (componentes), F4 (glosario), Argen |
| ADR-111 · skills y detector antes y después | Todas |
| ADR-123 · sin decir que el código lo escribe una IA | Todas (prueba de palabras vetadas) |
| Doc 32 · ensayo de los textos | Todas |
| ADR-127 · `textos-teselar` y banco de frases (doc 39) | Todas; revisión del 15/12 en F1 |
| ADR-025 · nada inventado | F3, F5 (investigación antes de la página) |
