import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'STYLECIRCLE — Discover Your Style. Share Your World.',
  description:
    'A modern fashion social networking platform combining social lookbooks, Pinterest-style discovery, a digital wardrobe, and AI Smart Mix & Match.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ivory text-charcoal antialiased">
        {children}
      </body>
    </html>
  );
}
