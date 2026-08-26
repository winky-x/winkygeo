import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'GeoAI - Agentic OSINT Geolocation Intelligence Platform',
  description:
    'Multi-agent OSINT geolocation system powered by Gemini 3.1 Flash Lite, EXIF forensics, SunCalc solar modeling, and OpenStreetMap spatial synthesis.',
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
