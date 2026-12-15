# 05 · SAD · Cómo se monta

> Escrito el 2026-12-11. *(Propuesta de Claude entera: es técnica y no necesita decisión de Rubén; se le avisa si algo
> cambia lo que él ve.)* Base: Next.js con `src/app/[lng]/`, textos en `src/i18n/dictionaries.ts` (1.553 líneas) y la portada
> en un solo `page.tsx` (2.021 líneas).

## Principio: los textos nuevos no van a `dictionaries.ts`

El diccionario ya es grande y es de la portada. Cada familia de páginas tiene su fichero de datos en `src/data/`, con el mismo
patrón que `cuandoAlgoFalla.ts` (textos por idioma, `SLUG`, `idiomaValido`) y su prueba:

| Fichero | Contiene |
|---|---|
| `src/data/servicios.ts` | Los 10 servicios: slug por idioma y **referencia** a sus textos de `dictionaries.ts` (no se copian: una sola fuente, como hoy el schema) |
| `src/data/gremios.ts` | Los 7 gremios: slug por idioma, idiomas en que existe (W4), textos, servicios a los que enlaza, pregunta de cierre |
| `src/data/pueblos.ts` | Pueblos: slug, coordenadas, idiomas, textos, cifras con su fuente y fecha |
| `src/data/glosario.ts` | Términos: slug por idioma, textos, servicios y términos enlazados, fuentes con fecha de consulta |
| `src/data/trabajos.ts` | Trabajos reales: captura, línea, servicio; y el caso de Argen vacío hasta tenerlo |

## Rutas

| Familia | es | ca | en |
|---|---|---|---|
| Servicio | `/es/servicios/<slug>` | `/ca/serveis/<slug>` | `/en/services/<slug>` |
| Gremio | `/es/sectores/<slug>` | `/ca/sectors/<slug>` | `/en/sectors/<slug>` (solo los de W4) |
| Pueblo | `/es/zona/<pueblo>` | `/ca/zona/<poble>` | `/en/area/<town>` |
| Glosario | `/es/glosario/<termino>` | `/ca/glossari/<terme>` | — (W4) |

- **Slugs traducidos** (`programa-citas` / `programa-cites`): quien busca en catalán ve su idioma en la dirección. El segmento
  de la familia también se traduce, con una carpeta por idioma resuelta por `generateStaticParams` y un mapa
  slug ↔ página en `src/data/`.
- **Todas estáticas** (`generateStaticParams`), como el recurso: nada que calcular al pedirlas.
- **Página que no existe en un idioma:** 404 real (`notFound()`), no redirección silenciosa; el selector de idioma ya no la
  ofrece (UX/UI).
- El `middleware.ts` no cambia: ya deja pasar cualquier ruta con `/(es|ca|en)/`.

## Componentes comunes

`BloqueCierre`, `FranjaPruebas`, `TrabajosReales`, `BarraContactoMovil` (sacada de `page.tsx`), `MigasDePan`,
`PlantillaArticulo` y `PlantillaCaso`, en `src/components/`. La cabecera y el pie de las páginas nuevas, comunes con el
recurso (hoy repetidos en su `page.tsx`).

## Metadatos y schema

- `generateMetadata` por página con `canonical` y `alternates.languages` **solo con los idiomas en que existe** (una
  `hreflang` a una página que da 404 la invalida).
- Un ayudante `jsonLd(pagina)` construye el grafo de cada página y lo enlaza por `@id` al `Organization` de `layout.tsx`:
  `Service` + `Offer` (servicios), `FAQPage`, `Article` (glosario), `BreadcrumbList` (todas), `Place`/`areaServed`
  (pueblos). **`Person`** pasa a tener `@id` propio, `jobTitle` de fundador y `worksFor` el `Organization`, sin `sameAs`
  personales (W8b).
- Se valida cada tipo con el validador de schema.org y la prueba de resultados enriquecidos de Google (páginas públicas, sin
  sesión) en cada fase.

## Sitemap

`src/app/sitemap.ts` deja de listar a mano: recorre `servicios`, `gremios`, `pueblos` y `glosario` y emite cada página en sus
idiomas con sus alternativas. Una prueba compara el sitemap con las rutas de `generateStaticParams` (que no falte ni sobre
ninguna). La raíz sigue fuera (redirección, 20/10).

## `llms.txt`

Pasa de fichero escrito a mano en `public/` a **generado** desde los mismos datos (`src/app/llms.txt/route.ts`, estático):
lo que hoy explica (cómo se empieza, catálogo con precios) se conserva como cabecera escrita, y debajo una sección por familia
con una línea por página. Una prueba comprueba que cada página del sitemap sale en él.

## Contador de visitas

El contador ya acepta cualquier ruta `/(es|ca|en)/…` (`limpiarRuta`, `src/lib/estadisticas/visita.ts`). Hay que comprobar que
el script que lo llama está en el `layout` y no solo en la portada; si no, se añade a las páginas nuevas. Sus reglas (gesto real
o 15 s, sin `navigator.webdriver`, sin sesión del panel) no cambian.

## Pruebas (además del DoD de la web)

- Unidad: datos completos en cada idioma declarado; cada gremio y término enlaza al menos a un servicio existente; ningún
  enlace interno a una ruta que no existe; sitemap = rutas; `llms.txt` ⊇ sitemap; el texto no contiene las palabras vetadas por
  ADR-123 y la norma del 31/10 (lista en la prueba).
- Producción: `scripts/en-produccion.sh <ruta> "texto único"` por página nueva, con `curl -L`, **sin clics** (ensucian el
  contador de la demo).
- **Rota sobre una copia:** se quita un idioma a un gremio en la copia de `gremios.ts` y la prueba de `hreflang` debe fallar;
  se restaura desde la copia.
