'use client';

import { useEffect, useRef, useState } from 'react';
import {
  TEXTOS,
  SLUG,
  calcularResultado,
  type Idioma,
  type Respuesta,
} from '../../../../data/cuandoAlgoFalla';
import { RESERVA_DIAGNOSTICO } from '../../../../lib/reserva';
import { WHATSAPP_RUBEN } from '../../../../lib/demo/enlace';

const ORDEN: Respuesta[] = ['si', 'no', 'nose'];

// De dónde viene la visita (`?origen=ig-historia`, `?origen=ig-copia`…): solo letras, números y guiones.
function origenDeLaUrl(): string {
  if (typeof window === 'undefined') return '';
  const o = new URLSearchParams(window.location.search).get('origen') ?? '';
  return /^[a-z0-9-]{1,40}$/.test(o) ? o : '';
}

export function Comprobacion({ idioma }: { idioma: Idioma }) {
  const t = TEXTOS[idioma];
  const [respuestas, setRespuestas] = useState<Record<string, Respuesta>>({});
  const [email, setEmail] = useState('');
  const [consiente, setConsiente] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<'consentimiento' | 'envio' | null>(null);
  const [visto, setVisto] = useState(false);
  const puertaRef = useRef<HTMLDivElement>(null);
  const resultadoRef = useRef<HTMLHeadingElement>(null);

  const hechas = t.preguntas.filter((p) => respuestas[p.id]).length;
  const completo = hechas === t.preguntas.length;
  const resultado = completo ? calcularResultado(respuestas, idioma) : null;

  // Al contestar la quinta, la puerta aparece debajo: se acerca sin saltar si ya se ve.
  const yaCompleto = useRef(false);
  useEffect(() => {
    if (completo && !yaCompleto.current && !visto) {
      yaCompleto.current = true;
      const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      puertaRef.current?.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth', block: 'nearest' });
    }
  }, [completo, visto]);

  useEffect(() => {
    if (visto) resultadoRef.current?.focus();
  }, [visto]);

  const enviar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (!consiente) {
      setError('consentimiento');
      return;
    }
    if (new FormData(e.currentTarget).get('botcheck')) return;
    if (!resultado) return;
    setEnviando(true);
    try {
      const resumen =
        resultado.fallos.length === 0
          ? '5 sí'
          : `${resultado.fallos.length} no: ${resultado.fallos.map((f) => TEXTOS.es.preguntas.find((p) => p.id === f.id)!.corto).join(', ')}`;
      const r = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          slug: SLUG,
          titulo: TEXTOS.es.tituloCorto,
          consentimiento: consiente,
          idioma,
          // Solo las respuestas: el texto del correo lo calcula el servidor (ver respuestasValidas).
          respuestas,
          origen: origenDeLaUrl() || 'landing-recursos',
          quePedia: `${TEXTOS.es.tituloCorto} · ${resumen}`,
        }),
      });
      const datos = await r.json().catch(() => ({}));
      if (!r.ok || datos.error) throw new Error('envio');
      setVisto(true);
    } catch {
      setError('envio');
    } finally {
      setEnviando(false);
    }
  };

  const reiniciar = () => {
    setRespuestas({});
    setVisto(false);
    yaCompleto.current = false;
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const reserva = resultado
    ? `${RESERVA_DIAGNOSTICO}&d=${encodeURIComponent(
        `${TEXTOS.es.tituloCorto}: ${resultado.fallos.map((f) => TEXTOS.es.preguntas.find((p) => p.id === f.id)!.corto).join(', ')}`,
      )}`
    : RESERVA_DIAGNOSTICO;

  return (
    <section aria-label={t.tituloCorto}>
      <ol className="grid gap-4 md:gap-5">
        {t.preguntas.map((p, i) => {
          const elegida = respuestas[p.id];
          return (
            <li
              key={p.id}
              className="caf-pregunta rounded-2xl border border-claridad/10 bg-[#052638]/70 p-5 md:p-7 grid gap-5 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-7"
              data-respondida={elegida ? 'si' : undefined}
            >
              <span
                aria-hidden="true"
                className="text-4xl md:text-5xl font-bold leading-none tabular-nums text-innovacion/90 md:w-12"
              >
                {i + 1}
              </span>
                <div>
                  <p id={`caf-${p.id}`} className="text-lg md:text-xl font-bold leading-snug mb-2 text-balance">{p.pregunta}</p>
                  <p className="text-[0.95rem] md:text-base leading-relaxed text-claridad/75 text-pretty">{p.comoSaberlo}</p>
                </div>
                <div className="caf-opciones grid grid-cols-3 md:flex gap-2" role="radiogroup" aria-labelledby={`caf-${p.id}`}>
                  {ORDEN.map((op) => (
                    <label key={op} className="caf-opcion" data-op={op}>
                      <input
                        type="radio"
                        name={p.id}
                        value={op}
                        checked={elegida === op}
                        disabled={visto}
                        onChange={() => setRespuestas((r) => ({ ...r, [p.id]: op }))}
                        className="sr-only"
                      />
                      <span>{t.respuestas[op]}</span>
                    </label>
                  ))}
                </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-4 text-sm text-claridad/70 flex justify-between gap-4" aria-live="polite">
        <span>{t.notaNoLoSe}</span>
        <span className="tabular-nums font-semibold text-claridad/85">{t.progreso(hechas, t.preguntas.length)}</span>
      </p>

      <div ref={puertaRef} className="mt-10 md:mt-14 scroll-mt-8">
        {completo && !visto && (
          <form
            onSubmit={enviar}
            className="caf-entra rounded-2xl border border-innovacion/40 bg-[#052638] p-6 md:p-10 grid gap-6 md:grid-cols-[1fr_1.1fr] md:gap-10 md:items-start"
            noValidate
          >
            <div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-3 text-balance">
                {resultado && resultado.fallos.length > 0 ? t.puerta.tituloFallos(resultado.fallos.length) : t.puerta.titulo}
              </h2>
              <p className="text-base md:text-lg leading-relaxed text-claridad/85 text-pretty">
                {resultado && resultado.fallos.length > 0 ? t.puerta.textoFallos(resultado.fallos.length) : t.puerta.texto}
              </p>
            </div>
            <div className="grid gap-4">
              <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />
              <label htmlFor="caf-email" className="text-sm font-semibold text-claridad/85">
                {t.puerta.email}
              </label>
              <input
                id="caf-email"
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.puerta.placeholder}
                className="form-input"
              />
              <label className="flex items-start gap-3 text-sm leading-relaxed text-claridad/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consiente}
                  onChange={(e) => setConsiente(e.target.checked)}
                  className="mt-1 h-5 w-5 flex-shrink-0 accent-[#00BFA5] cursor-pointer"
                />
                <span>
                  {t.puerta.consentimientoAntes}{' '}
                  <a
                    href={`/${idioma}/legal/privacidad`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-innovacion underline underline-offset-2 hover:text-claridad"
                  >
                    {t.puerta.consentimientoEnlace}
                  </a>{' '}
                  {t.puerta.consentimientoDespues}
                </span>
              </label>
              {error && (
                <p role="alert" className="text-sm text-[#ff9b8f]">
                  {error === 'consentimiento' ? (
                    t.puerta.errorConsentimiento
                  ) : (
                    <>
                      {t.puerta.errorEnvio}{' '}
                      <a
                        href={`https://wa.me/${WHATSAPP_RUBEN}?text=${encodeURIComponent(t.puerta.whatsappTexto)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-2 hover:text-claridad"
                      >
                        {t.puerta.errorEnvioEnlace}
                      </a>
                      .
                    </>
                  )}
                </p>
              )}
              <button type="submit" disabled={enviando || !email} className="caf-boton">
                {enviando ? t.puerta.enviando : t.puerta.boton}
              </button>
            </div>
          </form>
        )}

        {visto && resultado && (
          <div className="caf-entra rounded-2xl border border-innovacion/40 bg-[#052638] p-6 md:p-10">
            <h2 ref={resultadoRef} tabIndex={-1} className="text-2xl md:text-3xl font-bold tracking-tight mb-6 outline-none">
              {t.resultado.titulo}
            </h2>
            <ul className="grid gap-2 mb-7">
              {t.preguntas.map((p) => {
                const ok = respuestas[p.id] === 'si';
                return (
                  <li key={p.id} className="flex items-start gap-3 text-base md:text-lg">
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 inline-flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        ok ? 'bg-innovacion text-[#031622]' : 'bg-[#ff9b8f] text-[#031622]'
                      }`}
                    >
                      {ok ? '✓' : '✕'}
                    </span>
                    <span className={ok ? 'text-claridad/70' : 'text-claridad'}>
                      <span className="sr-only">{ok ? t.respuestas.si : t.respuestas.no}: </span>
                      {p.pregunta}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="text-lg md:text-xl leading-relaxed font-medium mb-3 max-w-[60ch] text-pretty">{resultado.texto}</p>
            <p className="text-base leading-relaxed text-claridad/85">
              {t.resultado.enCamino} {t.resultado.spam}
            </p>
            {resultado.nivel === 'muchos' && (
              <div className="mt-8 pt-7 border-t border-claridad/10 flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
                <p className="text-base md:text-lg leading-relaxed text-claridad/90">{t.resultado.diagnostico}</p>
                <a href={reserva} className="caf-boton caf-boton-sec whitespace-nowrap">
                  {t.resultado.diagnosticoBoton}
                </a>
              </div>
            )}
            <button type="button" onClick={reiniciar} className="mt-8 text-sm font-semibold text-claridad/75 underline underline-offset-4 hover:text-innovacion">
              {t.resultado.otraVez}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
