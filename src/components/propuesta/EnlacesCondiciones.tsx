// Un texto con los enlaces a las condiciones generales y particulares de esta propuesta. Siempre en pestaña nueva: nada en
// /p/ puede tocar el fragmento de la direccion, que lleva la capacidad para aceptar.
import React from 'react';
import type { Trozo } from '@/lib/propuestas/textos';

export interface RutasCondiciones {
  generales: string;
  particulares: string;
}

export default function EnlacesCondiciones({ trozos, rutas }: { trozos: Trozo[]; rutas: RutasCondiciones }) {
  return (
    <>
      {trozos.map((x, i) =>
        typeof x === 'string' ? (
          x
        ) : (
          <a key={i} href={rutas[x.a]} target="_blank" rel="noopener">
            {x.t}
          </a>
        ),
      )}
    </>
  );
}
