// Que condiciones se aplican a una propuesta: las que lleva escritas su instantanea, no las vigentes (clausula 12, ADR-129).
// La huella se recalcula al leerlas: si alguien edito el texto de una version ya usada, falla en vez de ensenar otra cosa.
import { condicionesVersion, huellaCondiciones, type Condiciones } from './condiciones';
import type { InstantaneaV1 } from './instantanea';
import { apartadosDe, huellaParticulares, nombresDe, particularesVersion, type Apartado, type Producto } from './particulares';

export interface Contrato {
  generales: { version: number; huella: string; condiciones: Condiciones };
  particulares: { version: number; huella: string; productos: Producto[]; nombres: string; titulo: string; apartados: Apartado[] };
}

/** null en las propuestas de antes del 24/12, que no las llevaban: se pueden leer, pero no aceptar. */
export function contratoDe(p: InstantaneaV1): Contrato | null {
  if (!p.condiciones) return null;
  const l = p.idioma ?? 'es';
  const { generales: g, particulares: x, productos } = p.condiciones;
  const condiciones = condicionesVersion(g.version);
  const particulares = particularesVersion(x.version);
  if (!condiciones || !particulares) throw new Error(`${p.referencia}: versión de condiciones desconocida (${g.version}, ${x.version})`);
  if (huellaCondiciones(l, condiciones) !== g.huella) throw new Error(`${p.referencia}: el texto de las condiciones generales v${g.version} ha cambiado`);
  if (huellaParticulares(productos, l, particulares) !== x.huella) throw new Error(`${p.referencia}: el texto de las particulares v${x.version} ha cambiado`);
  return {
    generales: { ...g, condiciones },
    particulares: { ...x, productos, nombres: nombresDe(productos, l), titulo: particulares.texto[l].titulo, apartados: apartadosDe(productos, l, particulares) },
  };
}
