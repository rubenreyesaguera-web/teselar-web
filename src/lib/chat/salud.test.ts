import { describe, expect, test } from 'bun:test';
import { puedeContestar } from './salud';

const claves = { gemini: 'g', groq: 'q' };
const responde = (vale: (url: string) => boolean) => async (url: string) => ({ ok: vale(url) });

describe('salud de TesS (vigilante de cinco minutos)', () => {
  test('con un proveedor que conteste, basta: TesS pasa al siguiente', async () => {
    expect(await puedeContestar(claves, responde((u) => u.includes('groq')))).toBe(true);
    expect(await puedeContestar(claves, responde((u) => u.includes('gemini-2.5-flash')))).toBe(true);
  });
  test('si no contesta ninguno, o las claves no valen, avisa', async () => {
    expect(await puedeContestar(claves, responde(() => false))).toBe(false);
    expect(await puedeContestar(claves, async () => { throw new Error('sin red'); })).toBe(false);
  });
  test('sin claves, avisa', async () => {
    expect(await puedeContestar({}, responde(() => true))).toBe(false);
  });
  test('la clave no va en la direccion', async () => {
    const urls: string[] = [];
    await puedeContestar({ gemini: 'SECRETA', groq: 'SECRETA' }, async (u) => { urls.push(u); return { ok: true }; });
    expect(urls.length).toBe(4);
    expect(urls.join(' ')).not.toContain('SECRETA');
  });
});
