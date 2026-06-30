import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';
import { Toaster } from 'sonner';

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist-sans',
});

export const metadata: Metadata = {
  title: 'MemeBlitz — How Well Do You Know Memes?',
  description:
    'The ultimate meme trivia game. Identify memes against the clock, build streaks, compete globally. Free to play.',
  keywords: ['meme game', 'meme quiz', 'meme trivia', 'meme test', 'viral memes', 'dank memes'],
  openGraph: {
    title: 'MemeBlitz — The Ultimate Meme Game',
    description: 'Test your meme knowledge. Race the clock. Go viral.',
    type: 'website',
    images: ['/og.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MemeBlitz',
    description: 'How well do you actually know memes?',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#070711',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} h-full`}>
      <body className="min-h-full antialiased">
        <div className="relative z-10">{children}</div>
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: 'rgba(15, 15, 30, 0.95)',
              border: '1px solid rgba(168, 85, 247, 0.3)',
              color: 'white',
              backdropFilter: 'blur(10px)',
            },
          }}
        />
      </body>
    </html>
  );
}
