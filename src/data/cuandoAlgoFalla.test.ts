import { describe, expect, test } from 'bun:test';
import { TEXTOS, calcularResultado, lista, respuestasValidas, type Respuesta } from './cuandoAlgoFalla';

const ids = ['copia', 'aviso', 'accesos', 'correo', 'whatsapp'];
const con = (noes: string[], nose: string[] = []): Record<string, Respuesta> =>
  Object.fromEntries(ids.map((id) => [id, noes.includes(id) ? 'no' : nose.includes(id) ? 'nose' : 'si']));

describe('Cuando algo falla: el resultado', () => {
  test('cinco «sí» es el resultado bueno', () => {
    const r = calcularResultado(con([]), 'es');
    expect(r.nivel).toBe('todo');
    expect(r.fallos).toHaveLength(0);
  });

  test('«No lo sé» cuenta como no', () => {
    const r = calcularResultado(con([], ['whatsapp']), 'es');
    expect(r.nivel).toBe('pocos');
    expect(r.texto).toBe('Tienes 1 por arreglar: WhatsApp. Empieza por WhatsApp.');
  });

  test('dos fallos dicen cuáles y por cuál empezar, en el orden de las preguntas', () => {
    const r = calcularResultado(con(['correo', 'aviso']), 'es');
    expect(r.texto).toBe('Tienes 2 por arreglar: el aviso de la web y el correo. Empieza por el aviso de la web.');
  });

  test('tres o más con la copia: se empieza por la copia', () => {
    const r = calcularResultado(con(['copia', 'aviso', 'correo']), 'es');
    expect(r.nivel).toBe('muchos');
    expect(r.texto).toBe(TEXTOS.es.resultado.muchos);
  });

  test('tres o más sin la copia: no dice «empieza por la copia»', () => {
    const r = calcularResultado(con(['aviso', 'accesos', 'correo']), 'es');
    expect(r.nivel).toBe('muchos');
    expect(r.texto).not.toContain('la copia');
    expect(r.texto).toContain('Empieza por el aviso de la web.');
  });

  test('en catalán y en inglés, la «y» de la lista es la suya', () => {
    expect(calcularResultado(con(['copia', 'correo']), 'ca').texto).toContain('la còpia i el correu');
    expect(calcularResultado(con(['copia', 'correo']), 'en').texto).toContain('the backup and your email');
  });

  test('los tres idiomas tienen las mismas cinco preguntas, en el mismo orden', () => {
    for (const lng of ['es', 'ca', 'en'] as const) {
      expect(TEXTOS[lng].preguntas.map((p) => p.id)).toEqual(ids);
    }
  });

  test('la puerta dice cuántas hay por arreglar, en singular y en plural, sin decir cuáles', () => {
    expect(TEXTOS.es.puerta.tituloFallos(1)).toBe('Tienes 1 cosa por arreglar');
    expect(TEXTOS.es.puerta.tituloFallos(3)).toBe('Tienes 3 cosas por arreglar');
    expect(TEXTOS.ca.puerta.tituloFallos(2)).toBe('Tens 2 coses per arreglar');
    expect(TEXTOS.en.puerta.tituloFallos(1)).toBe('You have 1 thing to fix');
    for (const lng of ['es', 'ca', 'en'] as const) {
      // «correo» no: en inglés su nombre corto es «your email», que sale en «Leave your email».
      for (const p of TEXTOS[lng].preguntas.filter((q) => q.id !== 'correo')) {
        expect(TEXTOS[lng].puerta.textoFallos(2)).not.toContain(p.corto);
      }
    }
  });

  test('el correo solo acepta las cinco respuestas y nada más', () => {
    expect(respuestasValidas(con(['copia']))).not.toBeNull();
    expect(respuestasValidas({ ...con([]), copia: '<b>hola</b>' })).toBeNull();
    expect(respuestasValidas({ ...con([]), extra: 'si' })).toBeNull();
    const { whatsapp, ...cuatro } = con([]);
    expect(respuestasValidas(cuatro)).toBeNull();
    expect(respuestasValidas('si')).toBeNull();
    expect(respuestasValidas(null)).toBeNull();
  });

  test('en catalán, sin el sustantivo, «En tens»', () => {
    expect(calcularResultado(con(['copia']), 'ca').texto).toMatch(/^En tens 1 per arreglar/);
  });

  test('la lista junta con comas y la última con «y»', () => {
    expect(lista(['a', 'b', 'c'], 'y')).toBe('a, b y c');
    expect(lista(['a'], 'y')).toBe('a');
  });
});
