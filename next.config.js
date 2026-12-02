import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['three', '@react-three/fiber', '@react-three/drei', 'framer-motion'],
  reactStrictMode: true,
  // Desde 2026-07-18 el repo raíz de TESELAR (padre de este directorio) también tiene su propio
  // package-lock.json (ADR-002). Next detecta ambos lockfiles y a veces infiere mal la raíz del
  // workspace, lo que rompe el bundling de vendor-chunks en `next start`. Fijamos la raíz aquí
  // explícitamente para que siempre sea este directorio.
  outputFileTracingRoot: __dirname,
  // Las propuestas (ADR-091): nunca indexadas ni archivadas, sin enviar la URL a otros sitios y sin que
  // nadie pueda meterlas en un marco. Va en cabecera ademas de en la meta, porque la cabecera tambien
  // cubre el 404 y cualquier respuesta que no sea HTML.
  // Enlace corto para el perfil personal de Ruben en Instagram (bio e historias; doc 11, 25/11): lo que entre por ahi
  // llega con la etiqueta ?origen=ig-ruben y sale en Estadisticas del panel. Temporal (307), por si cambia el destino.
  async redirects() {
    // Los cinco recursos de julio se retiran con «Cuando algo falla» (R5, Rubén, 2/12/2026): sus páginas, su página de
    // gracias y sus PDF llevan al recurso nuevo en el mismo idioma. Permanentes: no van a volver.
    const deJulio = ['checklist-autodiagnostico', 'guia-metodologia', 'analisis-rentabilidad', 'guia-seguridad', 'comparativa-erp'];
    return [
      { source: '/ruben', destination: '/es?origen=ig-ruben', permanent: false },
      ...deJulio.flatMap((slug) => [
        { source: `/:lng(es|ca|en)/recursos/${slug}`, destination: '/:lng/recursos/cuando-algo-falla', permanent: true },
        { source: `/:lng(es|ca|en)/recursos/${slug}/gracias`, destination: '/:lng/recursos/cuando-algo-falla', permanent: true },
        { source: `/pdfs/${slug}.pdf`, destination: '/es/recursos/cuando-algo-falla', permanent: true },
      ]),
    ];
  },
  async headers() {
    return [
      {
        source: '/p/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
        ],
      },
      // El panel privado (07_Pendientes, punto 7): nunca indexado, sin marcos, sin enviar la URL y sin cache.
      {
        source: '/panel/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
      {
        source: '/panel',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
      // Las tarjetas de colaborador (fase 4 del doc 31): publicas para quien tenga el enlace, pero nunca indexadas.
      {
        source: '/:lng(es|ca|en)/c/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
      // Las propuestas en landing propia (public/propuestas/), sin aceptacion ni enlaces a la web: lo mismo.
      {
        source: '/propuestas/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
        ],
      },
    ];
  },
};

export default nextConfig;
