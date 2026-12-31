import { describe, expect, test } from 'bun:test';
import { comparaPrecio, diceDesde, EN_LA_CHARLA, mandaFuera, prometeConectar, prometeWhatsAppAlCorreo } from './promesas';

describe('TesS no promete pasar el WhatsApp al correo', () => {
  test('lo que dijo en las baterías del 20 y el 23/11 se detecta, en los tres idiomas', () => {
    expect(prometeWhatsAppAlCorreo('Rubén monta un sistema para que los avisos de WhatsApp no se te pierdan y vayan directos a tu correo y a una hoja organizada, sin tocar tu número.')).toBe(true);
    expect(prometeWhatsAppAlCorreo('Te pasa los avisos del WhatsApp a tu correo.')).toBe(true);
    expect(prometeWhatsAppAlCorreo('Els missatges de WhatsApp et arriben al correu.')).toBe(true);
    expect(prometeWhatsAppAlCorreo('Your WhatsApp messages go straight to your email.')).toBe(true);
  });

  test('lo que sí puede decir no salta', () => {
    // La frase de la REGLA INSTALADORES: el formulario va al correo; el WhatsApp se queda donde está.
    expect(prometeWhatsAppAlCorreo('Un formulario de avisos en tu web que te llega a tu correo y a una hoja, y los que te escriban por WhatsApp los sigues teniendo ahí.')).toBe(false);
    // Citas: la versión con WhatsApp y el recordatorio por correo de la otra.
    expect(prometeWhatsAppAlCorreo('Tienes la versión con WhatsApp por 450€ o la de sin WhatsApp, con el recordatorio por correo el día antes.')).toBe(false);
    expect(prometeWhatsAppAlCorreo('Si quieres, Rubén lo mira contigo en una charla gratuita de 30 minutos. ¿Te paso el enlace?')).toBe(false);
    expect(prometeWhatsAppAlCorreo('Escríbele por WhatsApp al +34 653 232 735 y te contesta él.')).toBe(false);
  });
});

test('mandar a un programa de fuera se detecta; hablar de lo de Ruben, no (Ruben, 31/12)', () => {
  for (const t of [
    'Para algo tan directo como presupuestos y facturas, un programa estándar de cuota mensual te puede servir si no te importa adaptarte a lo que traen de serie.',
    'Si es solo una web sencilla, WordPress te sirve.',
    'Un programa de quota mensual et pot servir.',
    'A standard monthly program may be enough for you.',
    'Para una web sencilla, WordPress puede servirte si tienes tiempo para configurarlo.',
    'WordPress está bien si tienes tiempo y ganas de pelearte con plugins.',
    'Per fer només factures et basta amb qualsevol programa de facturació que ja existeixi.',
    'Doncs si només necessites fer factures, no et cal un programa a mida, i ho pots resoldre amb un programa de quota senzill.',
    'Per a això no et cal una cosa a mida, sinó un programa de facturació senzill dels que ja hi ha al mercat.',
    'Holded está muy bien para llevar la contabilidad y las facturas, pero no hace a medida los procesos específicos.',
    'WordPress puede servir si tienes tiempo y ganas de configurarlo.',
    'I tant, si només vols fer factures tens opcions de quota que et fan el servei.',
    'Holded es una herramienta estupenda para facturar.',
    'Un programa de cuota mensual te guarda los datos, pero no te hace los presupuestos.',
  ]) expect(mandaFuera(t)).toBe(true);
  for (const t of [
    ...Object.values(EN_LA_CHARLA),
    'Rubén no monta plantillas ni usa WordPress, sino que hace cada web desde cero.',
    'Si un programa entero es más de lo que necesitas, una automatización sencilla de 690€ + IVA te puede servir.',
    'Si ya tienes un programa de facturación, Rubén le pasa los datos.',
    'Las facturas salen en PDF y llegas cumpliendo con Verifactu, con el módulo de Rubén o con un programa que cumpla, conectado.',
    'Rubén no hace programas de cuota mensual.',
    '¿Con qué programa de facturación trabajas ahora?',
    'El programa de gestión a medida te encaja si llevas clientes, trabajos y facturas por separado.',
  ]) expect(mandaFuera(t)).toBe(false);
});

test('asegurar que se conecta con su programa se detecta; decir que Ruben lo mira, no', () => {
  for (const t of ['Rubén crea programas a medida y se conectan con tu Holded.', 'Sí, puedes seguir con tu programa de facturación: Rubén lo conecta con lo nuevo.', 'It connects to your program.'])
    expect(prometeConectar(t)).toBe(true);
  for (const t of ['Rubén mira con tu programa delante si se puede conectar y te lo dice por escrito.', 'Rubén mira si se conecta con Holded antes de que encargues nada.', 'La agenda se conecta con tu Google Calendar.', ...Object.values(EN_LA_CHARLA)])
    expect(prometeConectar(t)).toBe(false);
});

test('ni compara precios con una marca ni dice «desde» en un precio cerrado', () => {
  expect(comparaPrecio('Para lo que cuesta Holded, que es una cuota mensual por usuario, Rubén te monta algo adaptado.')).toBe(true);
  expect(comparaPrecio('Rubén lo mira con Holded delante. El programa cuesta 5.900€ + IVA con tres procesos.')).toBe(false);
  expect(diceDesde('Cuesta desde 5.900€ más IVA.')).toBe(true);
  expect(diceDesde('Con tres procesos, 5.900€ + IVA; con los nueve, 15.930€ + IVA.')).toBe(false);
});
