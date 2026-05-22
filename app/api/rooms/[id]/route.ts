import { NextResponse } from 'next/server';
import { getRoom } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const roomId = id.toUpperCase();
  const room = getRoom(roomId);

  if (!room) {
    return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 });
  }

  // To prevent cheating, we should ideally filter out opponent ships
  // But since we need to send the full state to both players for polling
  // Let's create a sanitized version of the room based on who is asking.
  // We can pass playerId via query param.
  const { searchParams } = new URL(request.url);
  const playerId = searchParams.get('playerId');

  // Time tracking logic
  if (room.status === 'playing' && room.lastTurnStartTime && room.turn) {
    const now = Date.now();
    const elapsed = Math.floor((now - room.lastTurnStartTime) / 1000);
    if (elapsed > 0) {
      const activePlayer = room.players.find(p => p.id === room.turn);
      if (activePlayer) {
        activePlayer.timeRemaining = Math.max(0, activePlayer.timeRemaining - elapsed);
        room.lastTurnStartTime = now;
        
        if (activePlayer.timeRemaining <= 0) {
          room.status = 'finished';
          const opponent = room.players.find(p => p.id !== room.turn);
          room.winner = opponent ? opponent.id : null;
          if (room.tournamentId && room.winner) {
            // Need to import updateTournamentMatch if not already
            const store = require('@/lib/store');
            store.updateTournamentMatch(room.tournamentId, room.id, room.winner);
          }
        }
      }
    }
  }

  const sanitizedRoom = {
    ...room,
    players: room.players.map(p => {
      // Hide ships for the opponent unless the game is finished
      if (p.id !== playerId && room.status !== 'finished') {
        return {
          ...p,
          ships: p.ships.filter(s => s.hits >= s.size) // Hide opponent ships EXCEPT the destroyed ones
        };
      }
      return p;
    })
  };

  return NextResponse.json(sanitizedRoom);
}
