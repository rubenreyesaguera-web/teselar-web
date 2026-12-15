# Medidas de cierre de la fase 1 · 2026-12-15

Las mismas herramientas que las de antes (`../2026-12-15/`), sobre la **vista previa del PR #71** (`0f4d7fd`) y sobre
**producción** a la misma hora, y además las dos versiones en local, para comparar sin el ruido de la red.

## 1 · Lighthouse móvil, tres pasadas (`bunx lighthouse@13.4.1`, Chrome sin ventana)

| Dónde | Rend. | Acc. | BP | SEO | LCP | TBT | Peso | Peticiones |
|---|---|---|---|---|---|---|---|---|
| Producción hoy (antes de la fase 1) | 95-97 | 100 | 100 | 100 | 2,2-2,7 s | 130-152 ms | 364 KB | 19 |
| Vista previa (fase 1) | 90-92 | 100 | 100 | 61* | 1,4-3,1 s | 143-363 ms | 371 KB | 20 |
| Local, `main` | 63-75 | 100 | 100 | 100 | 2,2-3,7 s | 1,1-1,6 s | 376 KB | 19 |
| Local, rama de la fase 1 | 67-78 | 100 | 100 | 100 | 2,2-3,5 s | 0,9-1,3 s | 382 KB | 19 |
| Vista previa, página de Citas | 99 | 100 | 100 | 61* | 1,8 s | 84 ms | 192 KB | 14 |
| **Producción después de publicar** (PR #71, 15/12 23:40) | **94-98** | 100 | 100 | 100 | 1,6-2,6 s | 154-184 ms | 370 KB | 19 |
| Producción después, página de Citas | 99 | 100 | 100 | 100 | 1,8 s | 102 ms | 192 KB | 13 |

\* **Falso positivo de la vista previa, no de la web:** Vercel añade `x-robots-tag: noindex` a todas las vistas previas
(comprobado con `curl -I`: producción no lo lleva) y Lighthouse pidió `robots.txt` sin la llave, así que recibió la pantalla de
entrada. La web no tiene ningún `noindex` (`grep` en el HTML generado: 0).

**Lectura:** en la misma máquina, la rama sale igual o algo mejor que `main` (rendimiento +2 a +3 de media, TBT más bajo) con 6 KB
más. La vista previa da 3-5 puntos menos que producción, pero no está en el dominio propio ni con su caché; **la medida que
manda es la de producción después de publicar**: 94-98, la misma que antes (95-97), con 6 KB más. El límite del plan (≤ ~450 KB, Acc., BP y SEO a 100) se
cumple. Las páginas de servicio pesan la mitad que la portada.

## 2 · Detector de Impeccable (`DO_NOT_TRACK=1 npx -y impeccable detect --json`)

| Página | Tamaño | Avisos |
|---|---|---|
| Portada, vista previa | 1280×800 | 7, los mismos que antes: titular grande (ahora 45 caracteres), 4 × líneas largas, tarjeta dentro de tarjeta, Space Grotesk |
| Portada, vista previa | 390×844 | 3, los mismos que antes |
| Citas (servicio) | 1280×800 y 390×844 | 1: Space Grotesk |

Space Grotesk es la marca (ADR-111). Ningún aviso nuevo.

## 3 · Schema (validador de schema.org)

Portada y cuatro páginas de servicio (es, ca, en): **sin errores**. El único aviso, `position` dentro de `Offer` en el catálogo
(de antes de la fase 1), se arregló en `0f4d7fd`. Tipos: `Organization`, `Person`, `WebSite`, `ProfessionalService`,
`FAQPage`, y en las de servicio `Service` y `BreadcrumbList`.

## Ficheros

`lighthouse-movil-*.json.gz` (sin capturas incrustadas; la llave de Vercel quitada) e `impeccable-*.json`.
