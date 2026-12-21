import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { metadatosLegal } from '../../../../lib/metadatosLegal';

// Su canonica y sus idiomas: sin esto heredaba los de la portada (ver metadatosLegal).
export async function generateMetadata({ params }: { params: Promise<{ lng: string }> }): Promise<Metadata> {
  return metadatosLegal('aviso-legal', (await params).lng);
}

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
