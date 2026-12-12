import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Export Policy & Terms of Trade | Hastina Motor Parts — Alisons General Trading LLP',
  description: 'Official Export Policy & Terms of Trade for Alisons General Trading LLP (Hastina Motor Parts): Minimum USD 1,000 order value, mandatory OEM part numbers, Incoterms, export documentation, and claims.',
  keywords: [
    'export policy hastina motor parts',
    'terms of trade alisons general trading llp',
    'automotive spare parts export terms india',
    'minimum export order value usd 1000',
    'oem part numbers export order india'
  ],
  alternates: {
    canonical: 'https://www.hastinamotorparts.in/terms',
  },
  openGraph: {
    title: 'Export Policy & Terms of Trade | Hastina Motor Parts',
    description: 'Official Export Policy & Terms of Trade governing international automotive spare parts orders with Alisons General Trading LLP.',
    url: 'https://www.hastinamotorparts.in/terms',
  },
  robots: {
    index: true,
    follow: true,
  }
};

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
