// ¿Puede contestar TesS? Lo pregunta un vigilante de fuera cada cinco minutos (UptimeRobot; ADR-126, addenda del 25/12).
// Mira si algun proveedor acepta la clave y tiene el modelo. No genera texto: 288 preguntas al dia se comerian el cupo
// gratuito. Por eso no ve un cupo agotado ni una respuesta mala; ve la web caida, una clave que ya no vale, un modelo
// retirado o un proveedor que no responde.
// Todos gratuitos con la misma clave; cada uno tiene su propio limite por minuto (12/11).
// gemini-2.5-flash ya no se da a proyectos nuevos: si la clave no lo tiene, falla al momento y se salta.
export const MODELOS_GEMINI = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash'];
export const MODELO_GROQ = 'openai/gpt-oss-20b';
const ESPERA_MS = 6_000;

type Pide = (url: string, init: RequestInit) => Promise<Pick<Response, 'ok'>>;

export async function puedeContestar(claves: { gemini?: string; groq?: string }, pide: Pide = fetch): Promise<boolean> {
  const mira = async (url: string, headers: Record<string, string>) => {
    const r = await pide(url, { headers, cache: 'no-store', signal: AbortSignal.timeout(ESPERA_MS) });
    if (!r.ok) throw new Error('no disponible');
    return true;
  };
  const intentos: Promise<boolean>[] = [];
  if (claves.gemini) {
    for (const m of MODELOS_GEMINI) {
      intentos.push(mira(`https://generativelanguage.googleapis.com/v1beta/models/${m}`, { 'x-goog-api-key': claves.gemini }));
    }
  }
  if (claves.groq) {
    intentos.push(mira(`https://api.groq.com/openai/v1/models/${MODELO_GROQ}`, { Authorization: `Bearer ${claves.groq}` }));
  }
  return Promise.any(intentos).catch(() => false);
}
