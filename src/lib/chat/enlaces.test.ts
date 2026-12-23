import { describe, expect, test } from 'bun:test';
import { trozosConEnlaces } from './enlaces';

const R = 'https://reservas.teselarsoftware.com/teselarsoftware?o=web';

describe('enlaces del chat de TesS', () => {
  test('el enlace se separa del texto y la puntuación pegada se queda fuera', () => {
    expect(trozosConEnlaces(`Míralo aquí: ${R}. ¿A qué te dedicas?`)).toEqual([
      { texto: 'Míralo aquí: ' },
      { texto: 'reservas.teselarsoftware.com', url: R },
      { texto: '. ¿A qué te dedicas?' },
    ]);
  });

  test('vale solo, al final, con dos seguidos y con la política de privacidad', () => {
    expect(trozosConEnlaces(R)).toEqual([{ texto: 'reservas.teselarsoftware.com', url: R }]);
    expect(trozosConEnlaces(`${R} ${R}`).filter(t => t.url)).toHaveLength(2);
    const p = 'https://www.teselarsoftware.com/es/legal/privacidad';
    expect(trozosConEnlaces(`(${p})`)[1]).toEqual({ texto: 'teselarsoftware.com/es/legal/privacidad', url: p });
  });

  test('sin enlaces, el mensaje queda igual', () => {
    expect(trozosConEnlaces('Hola, ¿qué tal?')).toEqual([{ texto: 'Hola, ¿qué tal?' }]);
  });

  test('los de fuera, los que se hacen pasar por el nuestro y los que no son https no se pueden pulsar', () => {
    for (const malo of [
      'https://ejemplo.com/teselarsoftware.com', 'https://teselarsoftware.com.malo.io', 'https://malo-teselarsoftware.com',
      'https://teselarsoftware.com@malo.io/', 'http://www.teselarsoftware.com', 'javascript:alert(1)',
    ]) expect(trozosConEnlaces(`Mira ${malo} ya`)).toEqual([{ texto: `Mira ${malo} ya` }]);
  });
});
