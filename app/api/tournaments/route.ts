import { NextResponse } from 'next/server';
import { createTournament } from '@/lib/store';

export async function POST(request: Request) {
  try {
    const { playerId, playerName } = await request.json();
    
    if (!playerId || !playerName) {
      return NextResponse.json({ error: 'Faltam dados do jogador' }, { status: 400 });
    }

    const tournamentId = Math.random().toString(36).substring(2, 8).toUpperCase();
    const tournament = createTournament(tournamentId, playerId, playerName);

    return NextResponse.json({ tournamentId: tournament.id });
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao criar torneio' }, { status: 500 });
  }
}
