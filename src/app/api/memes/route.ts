import { NextResponse } from 'next/server';
import { MEME_DATABASE } from '@/lib/memes';

export async function GET() {
  try {
    const trending = await fetch('https://api.imgflip.com/get_memes', {
      next: { revalidate: 3600 },
    });
    if (trending.ok) {
      const data = await trending.json();
      if (data.success) {
        return NextResponse.json({
          memes: MEME_DATABASE,
          trending: data.data.memes.slice(0, 20),
          total: MEME_DATABASE.length,
        });
      }
    }
  } catch {
    // fallback to static
  }

  return NextResponse.json({
    memes: MEME_DATABASE,
    trending: [],
    total: MEME_DATABASE.length,
  });
}
