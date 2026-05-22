import { NextResponse } from 'next/server';
import { createRoom, cleanOldRooms } from '@/lib/store';

export async function POST(request: Request) {
  try {
    const { playerId, playerName } = await request.json();
    
    if (!playerId || !playerName) {
      return NextResponse.json({ error: 'Faltam dados do jogador' }, { status: 400 });
    }

    // Clean old rooms periodically
    cleanOldRooms();

    const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    const room = createRoom(roomId, playerId, playerName);

    return NextResponse.json({ roomId: room.id });
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao criar sala' }, { status: 500 });
  }
}
