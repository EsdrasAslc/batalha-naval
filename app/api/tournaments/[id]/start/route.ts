import { NextResponse } from 'next/server';
import { getTournament, generateNextRound } from '@/lib/store';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tournamentId = id.toUpperCase();
  
  try {
    const { playerId } = await request.json();
    
    const tournament = getTournament(tournamentId);
    if (!tournament) {
      return NextResponse.json({ error: 'Torneio não encontrado' }, { status: 404 });
    }

    if (tournament.hostId !== playerId) {
      return NextResponse.json({ error: 'Apenas o anfitrião pode iniciar' }, { status: 403 });
    }

    if (tournament.status !== 'waiting') {
      return NextResponse.json({ error: 'Torneio já em andamento' }, { status: 400 });
    }

    const playersCount = tournament.players.length;
    if (playersCount < 4) {
      return NextResponse.json({ error: 'Mínimo de 4 jogadores' }, { status: 400 });
    }
    
    if (playersCount % 2 !== 0) {
      return NextResponse.json({ error: 'Número de jogadores precisa ser par' }, { status: 400 });
    }

    tournament.status = 'playing';
    
    // Automatically define total rounds based on players count
    tournament.totalRounds = Math.floor(playersCount / 2);

    generateNextRound(tournament);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
