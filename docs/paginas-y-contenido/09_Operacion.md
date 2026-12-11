# 09 · Operación · Cómo se mide y cómo crece

> Escrito el 2026-12-11. *(Propuesta de Claude, salvo lo que cita una W.)*

## Las dos fuentes de datos

1. **Search Console** (`teselarsoftware.com`, verificado el 13/11 con la cuenta de Teselar): impresiones, clics y búsquedas por
   página. Es de Rubén; **Claude no entra en su cuenta** (norma de Chrome). Rubén exporta el informe de rendimiento (páginas y
   consultas, últimos 3 meses) y lo deja en el Escritorio, o se le guía paso a paso.
2. **El contador de la web** (panel, estadísticas): visitas por ruta, entrada y origen. Lo lee Claude en local con
   `con-env-vercel.sh production ../scripts/panel-local.sh`.

## Punto de partida (fase 0)

Antes de tocar nada: el informe de Search Console desde el 13/11, las visitas por ruta del contador y las reservas de la
charla por origen (`?o=web`). Se guarda en `docs/paginas-y-contenido/medidas/` con la fecha. Sin esto no se puede decir si algo
funcionó.

## Cuándo se mira

- **Al cerrar cada fase:** que todas las páginas nuevas están en el sitemap y Search Console las ha recibido (se le pide a
  Rubén que envíe el sitemap la primera vez).
- **A las 4 y a las 8 semanas de publicar la F2** *(propuesta de Claude)*: impresiones por página de gremio y búsquedas que
  entran. Es la medida que dice si un gremio se parte en dos (W2) o si un término nuevo entra en el glosario (W7).
- **Cada mes**, en el repaso: reservas de la charla con origen en la web.

## Cuándo se añade una página

- **Gremio nuevo** (fuera de los siete) o **pueblo nuevo**: cuando haya material propio (una visita, un lead, una
  investigación con fuentes). Sin material, no hay página (ADR-025).
- **Término de glosario**: búsqueda vista en Search Console **y** un servicio al que llevar (W7).
- **Partir un gremio**: búsquedas separadas en Search Console (W2).
- **Inglés para un gremio que no lo tiene**: si llegan visitas en inglés a su página en castellano *(propuesta de Claude)*.

## Mantenimiento

- Un precio o una condición cambia en `dictionaries.ts` y se ve solo en las páginas de servicio (una sola fuente).
- Las páginas con fecha (cifras de pueblos, Verifactu) se repasan cada seis meses; la fecha de consulta va en el texto.
- El `llms.txt` y el sitemap se generan solos; las pruebas fallan si se desincronizan.
