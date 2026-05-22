export type ShipType = 'carrier' | 'battleship' | 'cruiser' | 'submarine' | 'destroyer';

export interface Ship {
  id: string;
  type: ShipType;
  size: number;
  x: number;
  y: number;
  orientation: 'horizontal' | 'vertical';
  hits: number;
}

export interface Player {
  id: string;
  name: string;
  ready: boolean;
  ships: Ship[];
  shots: { x: number; y: number; isHit: boolean }[];
  timeRemaining: number;
}

export interface Room {
  id: string;
  players: Player[];
  status: 'waiting' | 'placing' | 'playing' | 'finished';
  turn: string | null;
  winner: string | null;
  createdAt: number;
  tournamentId?: string;
  lastTurnStartTime?: number;
}

export interface TournamentPlayer {
  id: string;
  name: string;
  score: number;
  opponentsPlayed: string[];
  timeUsed: number;
}

export interface TournamentMatch {
  id: string;
  round: number;
  player1Id: string;
  player2Id: string;
  winnerId: string | null;
  status: 'playing' | 'finished';
}

export interface Tournament {
  id: string;
  hostId: string;
  players: TournamentPlayer[];
  status: 'waiting' | 'playing' | 'finished';
  currentRound: number;
  totalRounds: number;
  matches: TournamentMatch[];
  createdAt: number;
}

// Initial ship configurations
export const INITIAL_SHIPS = [
  { type: 'carrier' as ShipType, size: 5 },
  { type: 'battleship' as ShipType, size: 4 },
  { type: 'cruiser' as ShipType, size: 3 },
  { type: 'submarine' as ShipType, size: 3 },
  { type: 'destroyer' as ShipType, size: 2 },
];
