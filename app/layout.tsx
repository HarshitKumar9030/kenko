import type { Metadata } from 'next';
import { Outfit, Manrope } from 'next/font/google';
import './globals.css';
import { SmoothScroll } from './components/SmoothScroll';

const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' });

export const metadata: Metadata = {
  title: 'Kenko',
  description: 'Predictive analytics for your metabolic and cardio health.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${manrope.variable}`}>
      <body className="antialiased min-h-screen flex flex-col font-manrope">
        <SmoothScroll>
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
