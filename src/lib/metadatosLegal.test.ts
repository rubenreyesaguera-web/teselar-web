import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { metadatosLegal, type PaginaLegal } from './metadatosLegal';

const PAGINAS: PaginaLegal[] = ['privacidad', 'cookies', 'aviso-legal'];
const BASE = 'https://www.teselarsoftware.com';

describe('paginas legales', () => {
  test('cada una es su propia canonica, nunca la portada', () => {
    for (const p of PAGINAS) for (const lng of ['es', 'ca', 'en']) {
      const m = metadatosLegal(p, lng);
      expect(m.alternates?.canonical).toBe(`${BASE}/${lng}/legal/${p}`);
      expect(m.alternates?.languages).toEqual({
        'es-ES': `${BASE}/es/legal/${p}`, 'ca-ES': `${BASE}/ca/legal/${p}`, 'en-US': `${BASE}/en/legal/${p}`,
      });
    }
  });

  test('cada una tiene el layout que se los pone', () => {
    for (const p of PAGINAS) {
      const ruta = new URL(`../app/[lng]/legal/${p}/layout.tsx`, import.meta.url);
      expect(existsSync(ruta)).toBe(true);
      expect(readFileSync(ruta, 'utf8')).toContain(`metadatosLegal('${p}'`);
    }
  });
});
