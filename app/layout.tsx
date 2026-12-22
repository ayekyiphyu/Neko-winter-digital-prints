import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import ImageProtect from '@/components/ImageProtect';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Neko Winter Digital Prints',
  description:
    'Warm Japanese-stationery-inspired winter postcards for Burmese customers in Japan and Myanmar.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-[#faf7f2] text-[#3a2f2a] antialiased`}>
        <ImageProtect />
        {children}
      </body>
    </html>
  );
}
