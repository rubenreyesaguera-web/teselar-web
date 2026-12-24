import { describe, expect, mock, test } from 'bun:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ejemplo from '../../../scripts/propuesta.ejemplo.json';
import { hashOferta } from '@/lib/propuestas/canonico';
import { construirInstantanea, validarContenido, type InstantaneaV1 } from '@/lib/propuestas/instantanea';
import type { Estado } from '@/lib/propuestas/leer';

// Fuera de Next no hay router; el render en servidor solo necesita que exista.
mock.module('next/navigation', () => ({ useRouter: () => ({ refresh() {} }) }));
const { default: Propuesta } = await import('./Propuesta');
const { default: Particulares } = await import('./Particulares');

const META = { referencia: 'P-2026-001', version: 2, fecha: '2026-10-06' };
const instantanea = construirInstantanea(validarContenido(structuredClone(ejemplo)), META);

function pintar(p: InstantaneaV1, estado: Estado = 'vigente', aceptadaEl: Date | null = null, cumplidos: Record<number, string> = {}): string {
  return renderToStaticMarkup(
    <Propuesta instantanea={p} offerHash={hashOferta(p)} estado={estado} aceptadaEl={aceptadaEl} cumplidos={cumplidos} />,
  );
}

// El texto tal y como lo deja React en el HTML.
const escapar = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

function textosDe(v: unknown, fuera: string[] = []): string[] {
  if (typeof v === 'string') fuera.push(v);
  else if (Array.isArray(v)) v.forEach((x) => textosDe(x, fuera));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => textosDe(x, fuera));
  return fuera;
}

// Fechas e importes se formatean; las enumeraciones (unico/mensual, EUR) se traducen. El resto, tal cual.
// Las huellas y los productos de `condiciones` no se leen: deciden los enlaces y la casilla.
const FORMATEADOS = new Set([
  instantanea.condiciones!.generales.huella, instantanea.condiciones!.particulares.huella, ...instantanea.condiciones!.productos,
  '2026-10-06', '2026-11-05', 'unico', 'mensual', 'EUR', 'P-2026-001']);

describe('la página sale de la instantánea', () => {
  const html = pintar(instantanea);

  test('cada texto de la instantánea está en la página, literal', () => {
    const faltan = textosDe(instantanea).filter((t) => !FORMATEADOS.has(t) && !html.includes(escapar(t)));
    expect(faltan).toEqual([]);
  });

  test('portada: para quién, titular, tarjeta con total + IVA y los pagos, estado y botones', () => {
    expect(html).toContain(`Para ${escapar(instantanea.partes.cliente.nombre)} · ${escapar(instantanea.partes.cliente.negocio)}`);
    expect(html).toContain(`<h1 id="titular">${escapar(instantanea.portada.titular)}</h1>`);
    expect(html).toMatch(/<aside class="tarjeta"[\s\S]*Cómo se paga · 4 pagos[\s\S]*<\/aside>/);
    expect(html).toContain('Propuesta de Rubén Reyes Agüera · Teselar Software · NIF 47897952S · 6 de octubre de 2026');
    expect(html).toContain('765 €<span> + IVA</span>');
    expect(html).toContain('150 € al mes + IVA');
    expect(html).toContain('Válida hasta el 5 de noviembre de 2026');
    expect(html).toContain('Pendiente de aceptación');
    expect(html.match(/<button[^>]*>Aceptar propuesta/g)?.length).toBe(4); // botones: cabecera, portada, cierre y barra del móvil
  });

  test('el detalle va plegado hasta «Ver alcance completo», con un botón y no un enlace (no toca el fragmento)', () => {
    expect(html).toContain('<div id="alcance-completo" class="zona-alcance" hidden="">');
    expect(html).toContain('aria-controls="alcance-completo"');
    expect(html).not.toMatch(/href="#/);
  });

  test('ya no hay cuadro de datos aparte', () => {
    expect(html).not.toContain('class="datos"');
  });

  test('«Lo que aceptas»: el diálogo trae las condiciones; sin la capacidad del fragmento no hay formulario', () => {
    // En el servidor nunca hay fragmento: el formulario solo aparece en el navegador con el enlace completo.
    expect(html).toContain('Lo que aceptas');
    expect(html).toContain('<div class="condiciones">');
    expect(html).toContain('Para aceptar, abre el enlace completo que te envié');
    expect(html).not.toContain('<form');
  });

  test('un cambio en la instantánea se ve en la página (no hay texto de plantilla)', () => {
    const otra = structuredClone(instantanea);
    otra.solucion.resumen = 'Texto que solo existe en esta instantánea';
    expect(pintar(otra)).toContain('Texto que solo existe en esta instantánea');
    expect(pintar(otra)).not.toContain(escapar(instantanea.solucion.resumen));
  });

  test('sin garantía no hay sección de garantía, y la numeración no salta', () => {
    const h = pintar({ ...instantanea, garantia: null });
    expect(h).not.toContain('>Garantía<');
    expect(h).toContain('>08</span>Vigencia');
  });
});

describe('estados', () => {
  test('vencida avisa, enseña lo ofrecido y no deja aceptar', () => {
    const h = pintar(instantanea, 'vencida');
    expect(h).toContain('venció el 5 de noviembre de 2026');
    expect(h).toContain(escapar(instantanea.solucion.resumen));
    expect(h).not.toContain('Aceptar propuesta');
    expect(h).not.toContain('<dialog');
  });

  test('aceptada: fecha en hora de Lloret, sin botones, y el seguimiento con los hitos cumplidos', () => {
    const h = pintar(instantanea, 'aceptada', new Date('2026-10-08T09:15:00Z'), { 1: '2026-10-09T10:00:00Z' });
    expect(h).toContain('Aceptada el 8 de octubre de 2026 a las 11:15');
    expect(h).toContain('Propuesta aceptada');
    expect(h).not.toContain('Aceptar propuesta');
    expect(h).toMatch(/<aside class="tarjeta"[\s\S]*Cómo va[\s\S]*<\/aside>/);
    expect(h).not.toContain('Siguiente paso');
    expect(h).toContain('1 de 4 pasos cumplidos');
    expect(h).toContain('Cumplido el 9 de octubre de 2026 a las 12:00');
    expect(h.match(/>Pendiente</g)?.length).toBe(3);
  });

  test('retirada no enseña nada de la propuesta, tampoco escondido en el diálogo', () => {
    const h = pintar(instantanea, 'retirada');
    expect(h).toContain('se ha retirado');
    expect(h).toContain('<h1 id="titular">Propuesta P-2026-001</h1>');
    const filtrados = textosDe(instantanea).filter((t) => !FORMATEADOS.has(t) && t.length > 12 && h.includes(escapar(t)));
    expect(filtrados).toEqual([instantanea.partes.proveedor.marca].filter((t) => t.length > 12));
    expect(h).not.toContain('765');
  });
});

describe('en catalán (29/10)', () => {
  const ca = construirInstantanea(validarContenido({ ...structuredClone(ejemplo), idioma: 'ca' }), META);
  const h = pintar(ca);

  test('las palabras propias salen en catalán y no queda ninguna en castellano', () => {
    expect(h).toContain('lang="ca"');
    expect(h.match(/<button[^>]*>Acceptar la proposta/g)?.length).toBe(4);
    expect(h).toContain('Veure l’abast complet');
    expect(h).toContain('Vàlida fins al 5 de novembre del 2026');
    expect(h).toContain('El que acceptes');
    expect(h).not.toMatch(/<button[^>]*>Aceptar propuesta/); // el ejemplo, escrito en castellano, sí lo nombra en su texto
    for (const es of ['Lo que aceptas', 'Válida hasta', 'Qué incluye', 'Cómo se paga', 'Pendiente de aceptación']) {
      expect(h).not.toContain(es);
    }
  });

  test('aceptada, con la fecha en catalán', () => {
    expect(pintar(ca, 'aceptada', new Date('2026-10-08T09:15:00Z'))).toContain('Acceptada el 8 d’octubre del 2026, a les 11:15');
  });
});

describe('las condiciones, antes de aceptar (ADR-129)', () => {
  const enlaces = (h: string) => [...h.matchAll(/<a href="([^"]+)" target="_blank" rel="noopener">([^<]+)<\/a>/g)].map((m) => [m[1], m[2]]);

  test('los dos enlaces salen dos veces (portada y cierre), en pestaña nueva y a la versión de la propuesta', () => {
    const uno = [['/es/legal/condiciones/2', 'condiciones generales'], ['/p/P-2026-001/condiciones/es', 'particulares de lo que contratas']];
    expect(enlaces(pintar(instantanea))).toEqual([...uno, ...uno]);
  });

  test('una propuesta de antes, sin condiciones, se lee pero no se puede aceptar', () => {
    const { condiciones: _fuera, ...vieja } = instantanea;
    const h = pintar(vieja);
    expect(h).toContain(escapar(instantanea.solucion.resumen));
    expect(h).not.toContain('Aceptar propuesta <span');
    expect(h).not.toContain('<dialog');
  });

  test('la página de las particulares enseña solo lo contratado, en la lengua pedida', () => {
    const es = renderToStaticMarkup(<Particulares instantanea={instantanea} lengua="es" />);
    expect([...es.matchAll(/<h2[^>]*>([^<]+)</g)].map((m) => m[1])).toEqual(['Comunes', 'Citas que se reservan solas']);
    expect(es).toContain('href="/p/P-2026-001/condiciones/ca"');
    expect(es).not.toMatch(/Verifactu|Shopify/);
    expect(renderToStaticMarkup(<Particulares instantanea={instantanea} lengua="ca" />)).toContain('Cites que es reserven soles');
  });
});

describe('la auditoría ya pagada, en la tarjeta', () => {
  test('primer paso con ✓ antes de aceptar, con su fecha, y el precio entero a la vista', () => {
    const c = structuredClone(ejemplo);
    const p = construirInstantanea(
      validarContenido({
        ...c,
        pagos: { notas: [], hitos: [{ hito: 'Auditoría', importe_centimos: 15000, cuando: 'Antes de la sesión', pagado_el: '2026-09-28' }, ...c.pagos.hitos.slice(1)] },
      }),
      META,
    );
    const h = pintar(p);
    expect(h).toContain('765\u00a0€<span> + IVA</span>');
    expect(h).toMatch(/camino-paso hecho"[^>]*><span class="camino-punto" aria-hidden="true">✓/);
    expect(h).toContain('Ya pagado el 28 de septiembre de 2026');
    expect(h.match(/aria-selected="true"[^>]*aria-controls="paso-detalle-1"/)).not.toBeNull(); // abre por lo que falta
  });
});

describe('el diálogo antes de aceptar (ADR-117)', () => {
  test('lleva la información previa de la LSSI y ya no dice «no es una firma electrónica»', () => {
    const h = pintar(instantanea);
    expect(h).toContain('Antes de aceptar');
    expect(h).toContain('el contrato se puede formalizar en castellano o en catalán, como prefieras'.replace('el', 'El'));
    expect(h).not.toContain('firma electrónica');
  });
});

