// Una version concreta de las condiciones generales: la que enlaza cada propuesta, aunque despues haya otra (ADR-129). No se
// indexa: en Google solo tiene que salir la vigente.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import TextoCondiciones, { lenguaDe } from '@/components/TextoCondiciones';
import { condicionesVersion, rutaCondiciones } from '@/lib/propuestas/condiciones';

interface Props {
  params: Promise<{ lng: string; version: string }>;
}

const leer = (v: string) => (/^[1-9]\d{0,2}$/.test(v) ? condicionesVersion(Number(v)) : null);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lng, version } = await params;
  const c = leer(version);
  if (!c) return {};
  const l = lenguaDe(lng);
  return { title: `${c.texto[l].titulo} · v${c.version}`, robots: { index: false, follow: true }, alternates: { canonical: rutaCondiciones(l) } };
}

export default async function PaginaVersion({ params }: Props) {
  const { lng, version } = await params;
  const c = leer(version);
  if (!c) notFound();
  return <TextoCondiciones lng={lng} c={c} />;
}
