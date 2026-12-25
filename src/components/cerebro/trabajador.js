// Calcula la forma en segundo plano y la pasa sin copiarla.
import { creaForma } from './forma';

self.onmessage = (e) => {
  const f = creaForma(e.data.detalle, e.data.sitios);
  self.postMessage(f, [f.V.buffer, f.V2.buffer, f.MA.buffer, f.MI.buffer, f.FI.buffer]);
};
