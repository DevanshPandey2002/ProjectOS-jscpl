import type { Metadata } from 'next';
import './globals.css';
import './kriyarth.css';

export const metadata: Metadata = {
  title: 'Kriyarth ERP',
  description: 'Kriyarth ERP engineering workspace prototype',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
