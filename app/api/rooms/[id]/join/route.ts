import { NextResponse } from 'next/server';
import { joinRoom, getRoom } from '@/lib/store';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const roomId = id.toUpperCase();
  
  try {
    const { playerId, playerName } = await request.json();
    
    if (!playerId || !playerName) {
      return NextResponse.json({ error: 'Faltam dados do jogador' }, { status: 400 });
    }

    const room = getRoom(roomId);
    if (!room) {
      return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 });
    }

    if (room.players.length >= 2 && !room.players.some(p => p.id === playerId)) {
      return NextResponse.json({ error: 'Sala cheia' }, { status: 403 });
    }

    const success = joinRoom(roomId, playerId, playerName);
    
    if (success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ error: 'Erro ao entrar na sala' }, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
