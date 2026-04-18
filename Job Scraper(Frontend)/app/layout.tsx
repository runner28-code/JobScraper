import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './Providers';
import { Header } from '@/components/Header';

export const metadata: Metadata = {
  title: 'Job Scraper Dashboard',
  description: 'Job scraper dashboard for managing and viewing job listings',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <div className="min-h-screen bg-slate-50">
            <Header />
            <main className="container mx-auto px-4 py-8">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}