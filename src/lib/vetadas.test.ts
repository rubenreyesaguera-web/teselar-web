import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { dictionaries } from '../i18n/dictionaries';
import { TEXTOS } from '../data/cuandoAlgoFalla';
import { SERVICIOS } from '../data/servicios';
import { TRABAJOS } from '../data/trabajos';
import { GREMIOS } from '../data/gremios';
import { textoLlms } from '../data/llms';

// Palabras vetadas de la web publica (plan de paginas, fase 1; revision con `textos-teselar` del 15/12; ADR-123 y norma del
// 31/10). Lo que la revision quito no puede volver por descuido.
const leer = (ruta: string) => readFileSync(new URL(ruta, import.meta.url), 'utf8');
const PORTADA = leer('../app/[lng]/page.tsx');
const PUBLICO = [JSON.stringify(dictionaries), JSON.stringify(TEXTOS), JSON.stringify(SERVICIOS), JSON.stringify(TRABAJOS), JSON.stringify(GREMIOS), PORTADA, textoLlms()];

describe('palabras vetadas', () => {
  test('lo que quito la revision del 15/12', () => {
    const es_ca = JSON.stringify([dictionaries.es, dictionaries.ca]);
    expect(es_ca).not.toMatch(/agendar|ves rangos|veus rangs|alto impacto|alt impacte|optimizaci[oó] extrema|soluciones modulares|solucions modulars|recursos invisibles|filtros din[aá]micos|filtres din[aà]mics|administraci[oó] intuitiv|Freelancers|qu[eé] deseas/i);
    expect(JSON.stringify(dictionaries.en)).not.toMatch(/shows ranges|high-impact|extreme loading|modular solutions|dynamic filters|intuitive admin/i);
    expect(textoLlms()).not.toMatch(/pieza que encaja/i); // fuera de la portada (tramo 5) y de llms.txt (15/12)
    expect(PORTADA).not.toMatch(/All rights reserved|Semana de ajustes gratis|recursos invisibles|invisible resources/);
  });

  test('no dice que el codigo lo escribe una IA ni con que herramienta trabaja Ruben (ADR-123, 31/10)', () => {
    for (const t of PUBLICO) {
      expect(t).not.toMatch(/Claude Code|Anthropic|Copilot Workspace|(escrito|escribe|programad[oa]) (por|con) (una )?IA|written by (an )?AI/i);
      expect(t).not.toMatch(/\bCursor\b/); // con mayuscula: la clase CSS `cursor-pointer` no cuenta
    }
  });

  test('la objecion real, contestada en la portada y en las preguntas (Ruben, 15/12)', () => {
    expect(dictionaries.es.values.subtitle).toContain('ya funciona');
    expect(dictionaries.es.faq.q20.q).toContain('ya funciona');
    expect(PORTADA).toContain('t.faq.q20');
    expect(PORTADA).not.toContain('t.concept.text1');
  });
});

describe('idiomas y precio del asistente (Ruben, 15/12)', () => {
  const CHAT = leer('../components/ChatWidget.tsx');
  const TESS = leer('../app/api/chat/route.ts');
  test('TesS no dice que un asistente cuesta 1.600 €: es 990 € + 49 €/mes', () => {
    expect(CHAT + TESS).not.toMatch(/1\.600|1,600/);
    expect(CHAT).toContain('990€ + 49€/mes');
  });

  test('castellano y catalan, juntos e incluidos, en las cuatro webs (doc 40 de la boveda)', () => {
    const s = dictionaries.es.services;
    for (const f of [s.s3.f4, s.s6.f6, s.s5.f5, s.s7.f4]) expect(f).toMatch(/^Castellano(,| y) catalán/);
    expect(s.s5.price).toContain('3 idiomas');
    expect(s.s7.price).toContain('3 idiomas');
    expect(JSON.stringify(dictionaries)).not.toMatch(/1 idioma incluido|1 idioma inclòs|1 language included/);
  });
});
