import { NextResponse } from 'next/server';
import { getRoom } from '@/lib/store';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const roomId = id.toUpperCase();
  
  try {
    const { playerId, ships } = await request.json();
    
    const room = getRoom(roomId);
    if (!room) {
      return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 });
    }

    const player = room.players.find(p => p.id === playerId);
    if (!player) {
      return NextResponse.json({ error: 'Jogador não está na sala' }, { status: 403 });
    }

    player.ships = ships;
    player.ready = true;

    // Check if both players are ready
    if (room.players.length === 2 && room.players.every(p => p.ready)) {
      room.status = 'playing';
      // Randomly pick who starts
      room.turn = room.players[Math.random() < 0.5 ? 0 : 1].id;
      room.lastTurnStartTime = Date.now();
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
