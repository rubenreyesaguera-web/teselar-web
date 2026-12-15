# Medidas de antes · 2026-12-15 (fase 0 del plan de páginas y contenido)

Punto de partida de la web **antes de la fase 1** (`10_Plan_de_Implementacion.md`), para comparar con las mismas
herramientas al cerrar cada fase. Todo contra producción (`https://www.teselarsoftware.com/`, portada en castellano).

## 1 · Detector de Impeccable

`DO_NOT_TRACK=1 npx -y impeccable detect --json --viewport <tamaño> https://www.teselarsoftware.com/` (telemetría apagada en
`~/.impeccable/config.json`). Ficheros: `impeccable-portada-1280x800.json` y `impeccable-portada-390x844.json`.

| Tamaño | Avisos | Cuáles |
|---|---|---|
| 1280×800 | 7 (todos `warning`) | titular de 72 px y 40 caracteres que ocupa el 37 % del alto; 4 × líneas de 89-102 caracteres (objetivo < 80); tarjeta dentro de tarjeta; Space Grotesk en el 95 % del texto |
| 390×844 | 3 (2 `warning`, 1 `advisory`) | Space Grotesk; tarjeta dentro de tarjeta; un título cuya última línea es el 21 % de la anterior |

Space Grotesk es la marca: se respeta (ADR-111, «la marca manda sobre sus tics»). El titular grande y las líneas largas
son de la portada que la fase 1 acorta.

## 2 · Lighthouse móvil, tres pasadas

`CHROME_PATH=/usr/bin/google-chrome bunx lighthouse@13.4.1 <url> --output=json --chrome-flags="--headless=new"`, la misma
versión que el 6/10 y el 20/10. Ficheros: `lighthouse-movil-{1,2,3}.json.gz` (sin las capturas incrustadas, para no pesar
900 KB cada uno).

| Pasada | Rend. | Acc. | BP | SEO | LCP | TBT | Speed Index | CLS | Peso | Peticiones |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 93 | 100 | 100 | 100 | 2,6 s | 220 ms | 1,3 s | 0 | 363 KB | 20 |
| 2 | 93 | 100 | 100 | 100 | 2,7 s | 220 ms | 1,2 s | 0 | 364 KB | 20 |
| 3 | 92 | 100 | 100 | 100 | 2,6 s | 260 ms | 1,3 s | 0 | 363 KB | 20 |

**Contra el 20/10** (tras el rediseño, ADR-110): 95-97 / 100 / 100 / 100, LCP 2,3-2,5 s, TBT 120-160 ms, 321 KB en 14
peticiones. La portada ha ganado 42 KB y 6 peticiones desde entonces (lo añadido entre octubre y diciembre) y el rendimiento
ha bajado 3-4 puntos. El límite del plan para la fase 1 es **≤ ~450 KB** y Acc., BP y SEO a 100.

## 3 · Pantallas de alto de la portada

`portada-1280.webp` (1280 × 11 025) y `portada-390.png` (390 × 17 385), con Puppeteer: bajada lenta para disparar las
animaciones de entrada, `content-visibility` forzado a visible (solo en la captura) y 2,5 s de espera. La de 1280 en WebP (en PNG pesaba 1,5 MB); la de 390, en PNG porque WebP no pasa de 16 383 px de alto. Revisadas: salen
enteras hasta el pie.

## 4 · Contador de la web (visitas por ruta y origen)

Consulta de **solo lectura** (`BEGIN READ ONLY`, solo `SELECT`) contra la base de producción con
`scripts/con-env-vercel.sh production bun <consulta>`: las mismas tablas que lee el panel (`visita`, `demo_evento`,
`contacto`). El contador empezó a guardar el 8/11; aquí, **desde el 13/11** (la misma fecha que el informe de Search
Console) hasta hoy a las 14:42. Cuenta visitas, no personas.

- **Totales:** 24 visitas (entradas) y 26 páginas vistas. Desde el 8/11, 32 y 35.
- **Por ruta (vistas / entradas):** `/es` 11/9 · `/es/demo` 5/5 · `/es/recursos/cuando-algo-falla` 3/3 ·
  `/en/legal/privacidad` 2/2 · `/ca/recursos/cuando-algo-falla` 1/1 · `/en/recursos/cuando-algo-falla` 1/1 · `/en` 1/1 ·
  `/es/legal/privacidad` 1/1 · `/es/legal/condiciones` 1/1.
- **Por etiqueta `?origen=`:** sin etiqueta 23 · `ig-ruben` 1.
- **Por dominio de origen:** directo 10 · google.com 7 · m.facebook.com 4 · facebook.com 2 · l.instagram.com 1.
- **Por dispositivo:** escritorio 17 · móvil 6 · tableta 1.
- **Demo:** 5 aperturas, ningún paso a «panel» ni a «reservar».
- **Contactos (formulario) por origen:** ninguno.

**Reservas de la página de citas** (`reservas.teselarsoftware.com`, por origen `web`/`google`/`ig`): no se han medido aquí.
Viven en la base de teselar-citas, que es otro proyecto; se leen en una sesión suya o se piden a Rubén desde su panel.

## 5 · Search Console

`search-console-6-meses.zip`: el informe de rendimiento exportado por Rubén hoy (resultados web, **últimos 6 meses**, hasta el
13/12: los dos últimos días aún no están). Trae páginas, consultas, países, dispositivos y la serie diaria. Para comparar, la
próxima exportación con la misma ventana o con fechas personalizadas sobre la serie diaria.

- **Totales:** 17 clics y 723 impresiones en 6 meses; **desde el 13/11, 6 clics y 190 impresiones** (sumados de la serie diaria).
- **Consultas:** solo la marca trae clics («teselar», 4 clics, 357 impresiones, posición 9,9). La única consulta de negocio con
  impresiones es «automatizaciones en lloret» (44 impresiones, posición 7,5, ningún clic). El resto son la marca mal escrita
  («teslar software», «tesellar»…) o consultas ajenas.
- **Páginas:** la raíz (12 clics, 506 impresiones) y `/es` (4, 195); `/es/demo` 37 impresiones sin clics; la página de
  reservas aparece con 29.
- **Dispositivos:** móvil 9 clics / 275 impresiones; ordenador 8 / 447.
- **Países:** España 16 clics / 445 impresiones; el resto, impresiones sueltas sin clics.

Las páginas de servicio, gremio y pueblo de las fases 1 a 5 tienen que traer consultas de negocio que hoy no salen: es lo
que se compara a las 4 y a las 8 semanas de la fase 2 (`09_Operacion.md`).

## 6 · Skills del ADR-111

Siguen instaladas en el repo (`.claude/skills/`: `design-taste-frontend`, `emil-design-eng` e `impeccable`), fuera de git
por `.git/info/exclude`; **sin hook de Impeccable** (no hay `.claude/settings*.json` en el repo) y **telemetría apagada**
(`impeccable telemetry status`: «off»).
