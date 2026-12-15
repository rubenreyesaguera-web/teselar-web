import { textoLlms } from '../../data/llms';

// `llms.txt` generado en el build (plan de paginas, fase 1, tramo 6): sustituye al fichero escrito a mano de `public/`.
export const dynamic = 'force-static';

export function GET() {
  return new Response(textoLlms(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
