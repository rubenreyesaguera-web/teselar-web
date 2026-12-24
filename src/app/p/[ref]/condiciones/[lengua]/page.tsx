// Las condiciones particulares de una propuesta: /p/P-2026-001/condiciones/es. Solo los apartados de lo que contrata (ADR-129): no
// estan en la web ni en el sitemap, y el layout y la cabecera de /p ya dicen que no se indexe.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Particulares from '@/components/propuesta/Particulares';
import { FORMA_REFERENCIA, leerPropuesta } from '@/lib/propuestas/leer';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ ref: string; lengua: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ref, lengua } = await params;
  const titulo = lengua === 'ca' ? 'Condicions particulars' : 'Condiciones particulares';
  return { title: FORMA_REFERENCIA.test(ref) ? `${titulo} · ${ref} · Teselar Software` : 'Teselar Software' };
}

export default async function PaginaParticulares({ params }: Props) {
  const { ref, lengua } = await params;
  if (lengua !== 'es' && lengua !== 'ca') notFound();
  const p = await leerPropuesta(ref);
  // Retirada no ensena nada, tampoco por aqui.
  if (!p?.instantanea.condiciones || p.estado === 'retirada') notFound();
  return <Particulares instantanea={p.instantanea} lengua={lengua} />;
}
