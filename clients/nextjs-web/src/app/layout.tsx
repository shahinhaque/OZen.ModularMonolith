import type { Metadata } from 'next';
import { AppProviders } from '@/context/auth-context';
import './globals.css';

export const metadata: Metadata = {
  title: 'OZen Modular Monolith — Next.js Client',
  description: 'Next.js App Router dashboard connected to ASP.NET Core 10 Clean Architecture API'
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
