import type { Metadata } from 'next';
import { Poppins, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  title: 'LokalFrame Studio — Produksi Konten AI Lokal',
  description: 'Workstation produksi video AI lokal dengan Ollama (qwen3:8b & qwen2.5-coder:7b)',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${poppins.variable} ${jetbrainsMono.variable}`}>
      <body className="h-screen flex flex-col bg-canvas text-ink selection:bg-vermilion/15 selection:text-vermilion antialiased">
        {children}
      </body>
    </html>
  );
}