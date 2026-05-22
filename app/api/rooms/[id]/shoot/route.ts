import { NextResponse } from 'next/server';
import { getRoom, updateTournamentMatch } from '@/lib/store';
import { Ship } from '@/lib/types';

function isHit(x: number, y: number, ships: Ship[]) {
  for (const ship of ships) {
    for (let i = 0; i < ship.size; i++) {
      const shipX = ship.orientation === 'horizontal' ? ship.x + i : ship.x;
      const shipY = ship.orientation === 'vertical' ? ship.y + i : ship.y;
      
      if (shipX === x && shipY === y) {
        return { hit: true, ship };
      }
    }
  }
  return { hit: false };
}

function hasLost(ships: Ship[]) {
  return ships.every(ship => ship.hits >= ship.size);
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const roomId = id.toUpperCase();
  
  try {
    const { playerId, x, y } = await request.json();
    
    const room = getRoom(roomId);
    if (!room) {
      return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 });
    }

    if (room.status !== 'playing') {
      return NextResponse.json({ error: 'O jogo não está em andamento' }, { status: 400 });
    }

    if (room.turn !== playerId) {
      return NextResponse.json({ error: 'Não é o seu turno' }, { status: 403 });
    }

    const player = room.players.find(p => p.id === playerId);
    const opponent = room.players.find(p => p.id !== playerId);

    if (!player || !opponent) {
      return NextResponse.json({ error: 'Jogadores insuficientes' }, { status: 400 });
    }

    // Check if already shot here
    if (player.shots.some(s => s.x === x && s.y === y)) {
      return NextResponse.json({ error: 'Você já atirou nesta posição' }, { status: 400 });
    }

    // Update time first
    if (room.lastTurnStartTime) {
      const now = Date.now();
      const elapsed = Math.floor((now - room.lastTurnStartTime) / 1000);
      player.timeRemaining = Math.max(0, player.timeRemaining - elapsed);
      room.lastTurnStartTime = now;
      
      if (player.timeRemaining <= 0) {
        room.status = 'finished';
        room.winner = opponent.id;
        if (room.tournamentId) updateTournamentMatch(room.tournamentId, room.id, room.winner);
        return NextResponse.json({ error: 'Tempo esgotado!' }, { status: 400 });
      }
    }

    const { hit, ship } = isHit(x, y, opponent.ships);
    
    player.shots.push({ x, y, isHit: hit });

    if (hit) {
      player.timeRemaining += 45;
    }

    let destroyedShip = null;
    if (hit && ship) {
      ship.hits += 1;
      if (ship.hits >= ship.size) {
        destroyedShip = ship;
      }
    }

    // Check win condition
    if (hasLost(opponent.ships)) {
      room.status = 'finished';
      room.winner = playerId;
      
      if (room.tournamentId) {
        updateTournamentMatch(room.tournamentId, room.id, playerId);
      }
    } else if (!hit) {
      // Pass turn ONLY if missed
      room.turn = opponent.id;
      room.lastTurnStartTime = Date.now();
    }

    return NextResponse.json({ success: true, hit, destroyedShip });
  } catch (error) {
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
