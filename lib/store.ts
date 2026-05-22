import { Room, Tournament } from './types';

declare global {
  var rooms: Map<string, Room> | undefined;
  var tournaments: Map<string, Tournament> | undefined;
}

export const roomsStore: Map<string, Room> = globalThis.rooms || new Map<string, Room>();
export const tournamentsStore: Map<string, Tournament> = globalThis.tournaments || new Map<string, Tournament>();

if (process.env.NODE_ENV !== 'production') {
  globalThis.rooms = roomsStore;
  globalThis.tournaments = tournamentsStore;
}

export function createRoom(roomId: string, hostPlayerId: string, hostPlayerName: string): Room {
  const room: Room = {
    id: roomId,
    players: [
      {
        id: hostPlayerId,
        name: hostPlayerName,
        ready: false,
        ships: [],
        shots: [],
        timeRemaining: 300,
      },
    ],
    status: 'waiting',
    turn: null,
    winner: null,
    createdAt: Date.now(),
  };
  roomsStore.set(roomId, room);
  return room;
}

export function getRoom(roomId: string): Room | undefined {
  return roomsStore.get(roomId);
}

export function joinRoom(roomId: string, playerId: string, playerName: string): boolean {
  const room = roomsStore.get(roomId);
  if (!room) return false;
  if (room.players.length >= 2) return false;
  if (room.players.some((p) => p.id === playerId)) return true; // Already in room

  room.players.push({
    id: playerId,
    name: playerName,
    ready: false,
    ships: [],
    shots: [],
    timeRemaining: 300,
  });

  if (room.players.length === 2) {
    room.status = 'placing';
  }
  return true;
}

export function cleanOldRooms() {
  const now = Date.now();
  const ONE_HOUR = 60 * 60 * 1000;
  for (const [id, room] of roomsStore.entries()) {
    if (now - room.createdAt > ONE_HOUR) {
      roomsStore.delete(id);
    }
  }
  for (const [id, t] of tournamentsStore.entries()) {
    if (now - t.createdAt > ONE_HOUR * 2) {
      tournamentsStore.delete(id);
    }
  }
}

// Tournament Logic
export function getTournament(id: string): Tournament | undefined {
  return tournamentsStore.get(id);
}

export function createTournament(id: string, hostPlayerId: string, hostPlayerName: string): Tournament {
  const t: Tournament = {
    id,
    hostId: hostPlayerId,
    players: [{ id: hostPlayerId, name: hostPlayerName, score: 0, opponentsPlayed: [], timeUsed: 0 }],
    status: 'waiting',
    currentRound: 0,
    totalRounds: 0,
    matches: [],
    createdAt: Date.now()
  };
  tournamentsStore.set(id, t);
  return t;
}

export function joinTournament(id: string, playerId: string, playerName: string): boolean {
  const t = getTournament(id);
  if (!t || t.status !== 'waiting') return false;
  if (t.players.some(p => p.id === playerId)) return true; // already joined

  t.players.push({ id: playerId, name: playerName, score: 0, opponentsPlayed: [], timeUsed: 0 });
  return true;
}

export function generateNextRound(t: Tournament) {
  t.currentRound += 1;
  const roundMatches = [];
  
  // Sort by score
  const sortedPlayers = [...t.players].sort((a, b) => b.score - a.score);
  const paired = new Set<string>();

  for (let i = 0; i < sortedPlayers.length; i++) {
    const p1 = sortedPlayers[i];
    if (paired.has(p1.id)) continue;

    // Find closest opponent not played yet
    let p2 = null;
    for (let j = i + 1; j < sortedPlayers.length; j++) {
      const candidate = sortedPlayers[j];
      if (!paired.has(candidate.id) && !p1.opponentsPlayed.includes(candidate.id)) {
        p2 = candidate;
        break;
      }
    }

    // Fallback if everyone was played (should not happen in a correct math Swiss, but just in case)
    if (!p2) {
      for (let j = i + 1; j < sortedPlayers.length; j++) {
        if (!paired.has(sortedPlayers[j].id)) {
          p2 = sortedPlayers[j];
          break;
        }
      }
    }

    if (p2) {
      paired.add(p1.id);
      paired.add(p2.id);
      p1.opponentsPlayed.push(p2.id);
      p2.opponentsPlayed.push(p1.id);
      
      const matchRoomId = Math.random().toString(36).substring(2, 8).toUpperCase();
      createRoom(matchRoomId, p1.id, p1.name);
      joinRoom(matchRoomId, p2.id, p2.name);
      
      // Assign room to tournament
      const room = getRoom(matchRoomId);
      if (room) room.tournamentId = t.id;

      roundMatches.push({
        id: matchRoomId,
        round: t.currentRound,
        player1Id: p1.id,
        player2Id: p2.id,
        winnerId: null,
        status: 'playing' as const
      });
    }
  }

  t.matches.push(...roundMatches);
}

export function updateTournamentMatch(tournamentId: string, roomId: string, winnerId: string) {
  const t = getTournament(tournamentId);
  if (!t) return;

  const match = t.matches.find(m => m.id === roomId);
  if (match && match.status !== 'finished') {
    match.winnerId = winnerId;
    match.status = 'finished';
    
    // Update score and timeUsed
    const room = getRoom(roomId);
    if (room) {
      for (const roomPlayer of room.players) {
        const tPlayer = t.players.find(p => p.id === roomPlayer.id);
        if (tPlayer) {
          tPlayer.timeUsed += (300 - roomPlayer.timeRemaining);
        }
      }
    }

    const winner = t.players.find(p => p.id === winnerId);
    if (winner) winner.score += 1;

    // Check if all matches in current round are finished
    const currentRoundMatches = t.matches.filter(m => m.round === t.currentRound);
    const allFinished = currentRoundMatches.every(m => m.status === 'finished');

    if (allFinished) {
      if (t.currentRound >= t.totalRounds) {
        t.status = 'finished';
      } else {
        generateNextRound(t);
      }
    }
  }
}
