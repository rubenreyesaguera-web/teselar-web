// Lo que se dice de los pagos en la pagina, el correo y el PDF, en un solo sitio.
import type { Lengua } from './condiciones';
import { euros, fechaLarga } from './formato';
import type { HitoDePago, InstantaneaV1 } from './instantanea';
import { TEXTOS } from './textos';

/** «Señal: 150 € + IVA — Al aceptar», y si ya esta pagado, cuando. */
export function lineaDePago(h: HitoDePago, l: Lengua): string {
  const T = TEXTOS[l];
  return `${h.hito}: ${euros(h.importe_centimos)}${T.masIva} — ${h.cuando}${h.pagado_el ? ` (${T.pagadoEl(fechaLarga(h.pagado_el, l))})` : ''}`;
}

/** Que se paga primero al aceptar. `null`: nada, porque la auditoria ya cubre la señal (ADR-129, 6). */
export function primerPago(p: InstantaneaV1): { hito: string; importe_centimos: number; mensual: boolean } | null {
  const { hitos } = p.pagos;
  if (!hitos.length) {
    const c = p.precio.conceptos[0];
    return { hito: c.concepto, importe_centimos: c.importe_centimos, mensual: true };
  }
  if (!hitos[0].pagado_el) return { ...hitos[0], mensual: false };
  // Con la auditoria pagada, solo falta algo al aceptar si la señal era mayor.
  const total = hitos.reduce((s, h) => s + h.importe_centimos, 0);
  return total > hitos[0].importe_centimos * 10 && hitos[1] ? { ...hitos[1], mensual: false } : null;
}
