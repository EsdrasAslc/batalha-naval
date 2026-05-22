import { NextResponse } from 'next/server';
import { joinTournament, getTournament } from '@/lib/store';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tournamentId = id.toUpperCase();
  
  try {
    const { playerId, playerName } = await request.json();
    
    if (!playerId || !playerName) {
      return NextResponse.json({ error: 'Faltam dados do jogador' }, { status: 400 });
    }

    const tournament = getTournament(tournamentId);
    if (!tournament) {
      return NextResponse.json({ error: 'Torneio não encontrado' }, { status: 404 });
    }

    if (tournament.status !== 'waiting') {
      return NextResponse.json({ error: 'O torneio já começou' }, { status: 403 });
    }

    const success = joinTournament(tournamentId, playerId, playerName);
    
    if (success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ error: 'Erro ao entrar no torneio' }, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
