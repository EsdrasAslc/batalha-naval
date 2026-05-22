import { NextResponse } from 'next/server';
import { getTournament } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tournamentId = id.toUpperCase();
  const tournament = getTournament(tournamentId);

  if (!tournament) {
    return NextResponse.json({ error: 'Torneio não encontrado' }, { status: 404 });
  }

  return NextResponse.json(tournament);
}
