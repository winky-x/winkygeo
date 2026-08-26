import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'WinkyGeo - Autonomous OSINT Geolocation Intelligence Platform',
  description:
    'Decompose any photo or video frame into geographic coordinates, satellite geometry matches, and verifiable evidentiary reasoning.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-background text-slate-100 min-h-screen antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
        {children}
      </body>
    </html>
  );
}
