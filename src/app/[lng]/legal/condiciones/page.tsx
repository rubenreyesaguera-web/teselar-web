// Condiciones generales de contratacion vigentes (ADR-117). El texto sale de `src/lib/propuestas/condiciones.ts`.
import type { Metadata } from 'next';
import TextoCondiciones, { lenguaDe } from '@/components/TextoCondiciones';
import { CONDICIONES, rutaCondiciones } from '@/lib/propuestas/condiciones';

interface Props {
  params: Promise<{ lng: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lng } = await params;
  const l = lenguaDe(lng);
  return {
    title: `${CONDICIONES.texto[l].titulo} · v${CONDICIONES.version}`,
    alternates: { languages: { es: rutaCondiciones('es'), ca: rutaCondiciones('ca') } },
  };
}

export default async function PaginaCondiciones({ params }: Props) {
  return <TextoCondiciones lng={(await params).lng} c={CONDICIONES} />;
}
