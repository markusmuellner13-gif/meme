import { NextRequest, NextResponse } from 'next/server';
import { turso, initDB } from '@/lib/turso';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get('mode');
  const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);

  if (!turso) {
    return NextResponse.json({ scores: [] });
  }

  try {
    await initDB();

    const sql = mode
      ? `SELECT * FROM scores WHERE mode = ? ORDER BY score DESC LIMIT ?`
      : `SELECT * FROM scores ORDER BY score DESC LIMIT ?`;

    const args = mode ? [mode, limit] : [limit];
    const result = await turso.execute({ sql, args });

    const scores = result.rows.map((r) => ({
      id: r.id,
      player_name: r.player_name,
      score: r.score,
      mode: r.mode,
      streak: r.streak,
      correct_answers: r.correct_answers,
      total_questions: r.total_questions,
      created_at: r.created_at,
    }));

    return NextResponse.json({ scores });
  } catch (err) {
    console.error('Leaderboard fetch error:', err);
    return NextResponse.json({ scores: [] });
  }
}

export async function POST(req: NextRequest) {
  if (!turso) {
    return NextResponse.json({ ok: false, error: 'DB not configured' }, { status: 503 });
  }

  try {
    await initDB();
    const body = await req.json();
    const { player_name, score, mode, streak, correct_answers, total_questions } = body;

    if (!player_name || score === undefined || !mode) {
      return NextResponse.json({ ok: false, error: 'Missing fields' }, { status: 400 });
    }

    await turso.execute({
      sql: `INSERT INTO scores (player_name, score, mode, streak, correct_answers, total_questions)
            VALUES (?, ?, ?, ?, ?, ?)`,
      args: [
        String(player_name).slice(0, 30),
        Number(score),
        String(mode),
        Number(streak || 0),
        Number(correct_answers || 0),
        Number(total_questions || 0),
      ],
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Score submit error:', err);
    return NextResponse.json({ ok: false, error: 'DB error' }, { status: 500 });
  }
}
