'use client';

import React, { useState } from 'react';
import { Ship as ShipType } from '@/lib/types';
import { Grid } from './Grid';

const SHIPS_TO_PLACE = [
  { type: 'carrier', size: 5, label: 'Porta-aviões (5)' },
  { type: 'battleship', size: 4, label: 'Encouraçado (4)' },
  { type: 'cruiser', size: 3, label: 'Cruzador (3)' },
  { type: 'submarine', size: 3, label: 'Submarino (3)' },
  { type: 'destroyer', size: 2, label: 'Contratorpedeiro (2)' },
];

export function ShipPlacer({ onReady }: { onReady: (ships: ShipType[]) => void }) {
  const [placedShips, setPlacedShips] = useState<ShipType[]>([]);
  const [currentShipIndex, setCurrentShipIndex] = useState(0);
  const [orientation, setOrientation] = useState<'horizontal' | 'vertical'>('horizontal');
  const [hoverPos, setHoverPos] = useState({ x: -1, y: -1 });

  const currentShipToPlace = SHIPS_TO_PLACE[currentShipIndex];
  
  const isValidPlacement = (x: number, y: number, size: number, orient: string) => {
    if (orient === 'horizontal' && x + size > 10) return false;
    if (orient === 'vertical' && y + size > 10) return false;

    // Check collision with other ships
    for (const ship of placedShips) {
      for (let i = 0; i < ship.size; i++) {
        const sx = ship.orientation === 'horizontal' ? ship.x + i : ship.x;
        const sy = ship.orientation === 'vertical' ? ship.y + i : ship.y;

        for (let j = 0; j < size; j++) {
          const cx = orient === 'horizontal' ? x + j : x;
          const cy = orient === 'vertical' ? y + j : y;

          if (sx === cx && sy === cy) return false;
        }
      }
    }

    return true;
  };

  const hoveredCells = [];
  if (currentShipToPlace && hoverPos.x !== -1) {
    const valid = isValidPlacement(hoverPos.x, hoverPos.y, currentShipToPlace.size, orientation);
    for (let i = 0; i < currentShipToPlace.size; i++) {
      const cx = orientation === 'horizontal' ? hoverPos.x + i : hoverPos.x;
      const cy = orientation === 'vertical' ? hoverPos.y + i : hoverPos.y;
      if (cx < 10 && cy < 10) {
        hoveredCells.push({ x: cx, y: cy, valid });
      }
    }
  }

  const handleCellClick = (x: number, y: number) => {
    if (!currentShipToPlace) return;

    if (isValidPlacement(x, y, currentShipToPlace.size, orientation)) {
      const newShip: ShipType = {
        id: Math.random().toString(36).substr(2, 9),
        type: currentShipToPlace.type as any,
        size: currentShipToPlace.size,
        x,
        y,
        orientation,
        hits: 0,
      };
      setPlacedShips([...placedShips, newShip]);
      setCurrentShipIndex(currentShipIndex + 1);
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-8 items-start">
      <div className="flex-1">
        <h3 className="text-xl font-bold mb-4 text-white">Posicione sua Frota</h3>
        
        {currentShipToPlace ? (
          <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700 mb-6 backdrop-blur-sm">
            <p className="text-blue-200 mb-2">Posicionando: <span className="font-bold text-white">{currentShipToPlace.label}</span></p>
            <button
              onClick={() => setOrientation(orientation === 'horizontal' ? 'vertical' : 'horizontal')}
              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2 font-medium"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
              Girar ({orientation === 'horizontal' ? 'Horizontal' : 'Vertical'})
            </button>
            <p className="text-sm text-slate-400 mt-3">Dica: Clique no tabuleiro para posicionar o navio.</p>
          </div>
        ) : (
          <div className="bg-green-900/50 border border-green-500/50 p-6 rounded-xl mb-6 text-center backdrop-blur-sm">
            <h4 className="text-green-400 font-bold text-xl mb-2">Frota Posicionada!</h4>
            <p className="text-slate-300 mb-4">Todos os navios estão prontos para a batalha.</p>
            <button
              onClick={() => onReady(placedShips)}
              className="bg-green-500 hover:bg-green-400 text-slate-900 font-bold px-8 py-3 rounded-lg transition-all transform hover:scale-105 shadow-lg shadow-green-500/20"
            >
              Estou Pronto!
            </button>
          </div>
        )}

        <div className="mt-4">
          <h4 className="text-slate-300 font-medium mb-2 text-sm">Sua Frota:</h4>
          <div className="flex flex-wrap gap-2">
            {placedShips.map(ship => (
              <div key={ship.id} className="bg-slate-700 text-slate-200 text-xs px-2 py-1 rounded">
                {SHIPS_TO_PLACE.find(s => s.type === ship.type)?.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-none bg-slate-900/80 p-4 rounded-xl border border-slate-700 shadow-2xl backdrop-blur-sm">
        <Grid
          size={10}
          ships={placedShips}
          interactive={!!currentShipToPlace}
          onCellHover={(x, y) => setHoverPos({ x, y })}
          onCellClick={handleCellClick}
          hoveredCells={hoveredCells}
        />
      </div>
    </div>
  );
}
