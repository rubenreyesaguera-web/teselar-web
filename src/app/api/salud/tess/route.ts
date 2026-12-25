// Direccion para el vigilante de TesS: 200 si puede contestar, 503 si no. No dice con que proveedor ni da mas datos.
import { NextResponse } from 'next/server';
import { puedeContestar } from '../../../../lib/chat/salud';

export const dynamic = 'force-dynamic';

// Un minuto de memoria: quien la llame mil veces no gasta mil consultas
let ultima = { en: 0, ok: false };

export async function GET() {
  if (Date.now() - ultima.en > 60_000) {
    const ok = await puedeContestar({
      gemini: process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY,
      groq: process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY,
    });
    ultima = { en: Date.now(), ok };
  }
  return NextResponse.json({ ok: ultima.ok }, { status: ultima.ok ? 200 : 503, headers: { 'Cache-Control': 'no-store' } });
}
