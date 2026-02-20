import type { Metadata, Viewport } from 'next';
import '@/styles/globals.css';
import ThemeProvider from '@/components/layout/ThemeProvider';
import TranslatedFooter from '@/components/layout/TranslatedFooter';
import SkipToContent from '@/components/layout/SkipToContent';

export const metadata: Metadata = {
  title: 'Starfish — Pelvic Floor Therapy for Kids',
  description:
    'A free, kid-friendly web app that guides children ages 7–16 through age-appropriate pelvic floor exercises at home.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Nunito:wght@400;600;700;800&family=Noto+Sans+Hebrew:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen">
        <SkipToContent />
        <ThemeProvider>
          <main id="main-content">
            {children}
          </main>
        </ThemeProvider>
        <TranslatedFooter />
      </body>
    </html>
  );
}
