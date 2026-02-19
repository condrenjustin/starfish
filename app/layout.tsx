import type { Metadata, Viewport } from 'next';
import '@/styles/globals.css';
import ThemeProvider from '@/components/layout/ThemeProvider';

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
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Nunito:wght@400;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen">
        <a href="#main-content" className="skip-to-content">
          Skip to content
        </a>
        <ThemeProvider>
          <main id="main-content">
            {children}
          </main>
        </ThemeProvider>

        {/* Medical disclaimer — persistent, non-intrusive */}
        <footer className="mt-auto py-4 px-6 text-center text-xs text-[var(--color-text-muted)] border-t border-[var(--color-border)]">
          <p>
            Starfish provides educational exercise guidance and is not a substitute for medical advice.
            Consult your child&apos;s healthcare provider before beginning any exercise program.
            If your child experiences pain during any exercise, stop immediately and contact their provider.
          </p>
        </footer>
      </body>
    </html>
  );
}
