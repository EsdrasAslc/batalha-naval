'use client';

import React from 'react';
import { Ship as ShipType } from '@/lib/types';

interface GridProps {
  size?: number;
  ships?: ShipType[];
  shots?: { x: number; y: number; isHit: boolean }[];
  onCellClick?: (x: number, y: number) => void;
  onCellHover?: (x: number, y: number) => void;
  hoveredCells?: { x: number; y: number; valid: boolean }[];
  hideShips?: boolean;
  interactive?: boolean;
}

export function Grid({
  size = 10,
  ships = [],
  shots = [],
  onCellClick,
  onCellHover,
  hoveredCells = [],
  hideShips = false,
  interactive = false,
}: GridProps) {
  const cells = Array.from({ length: size * size }, (_, i) => {
    const x = i % size;
    const y = Math.floor(i / size);
    return { x, y };
  });

  const getShipAt = (x: number, y: number) => {
    for (const ship of ships) {
      for (let i = 0; i < ship.size; i++) {
        const shipX = ship.orientation === 'horizontal' ? ship.x + i : ship.x;
        const shipY = ship.orientation === 'vertical' ? ship.y + i : ship.y;
        if (shipX === x && shipY === y) return ship;
      }
    }
    return null;
  };

  const getShotAt = (x: number, y: number) => {
    return shots.find(s => s.x === x && s.y === y);
  };

  const isHovered = (x: number, y: number) => {
    return hoveredCells.find(h => h.x === x && h.y === y);
  };

  return (
    <div
      className="grid gap-1 bg-blue-900/50 p-2 rounded-lg"
      style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
      onMouseLeave={() => onCellHover && onCellHover(-1, -1)}
    >
      {cells.map(({ x, y }) => {
        const ship = getShipAt(x, y);
        const shot = getShotAt(x, y);
        const hover = isHovered(x, y);
        
        const isDestroyed = ship && ship.hits >= ship.size;
        
        let cellClass = 'w-8 h-8 sm:w-10 sm:h-10 rounded transition-colors duration-200 ';
        
        if (shot) {
          if (shot.isHit) {
            const isSunk = ship ? ship.hits >= ship.size : false;
            cellClass += isSunk ? 'bg-red-500 ' : 'bg-yellow-400 ';
          } else {
            cellClass += 'bg-blue-300/80 ';
          }
        } else if (isDestroyed && !hideShips) {
          cellClass += 'bg-red-900 border-2 border-red-700 animate-pulse ';
        } else if (ship && !hideShips) {
          cellClass += 'bg-slate-700 border-2 border-slate-600 ';
        } else if (hover) {
          cellClass += hover.valid ? 'bg-green-400/50 ' : 'bg-red-500/50 ';
        } else {
          cellClass += 'bg-blue-500/30 hover:bg-blue-400/50 ';
        }

        if (interactive && !shot) {
          cellClass += 'cursor-pointer ';
        }

        return (
          <div
            key={`${x}-${y}`}
            className={cellClass}
            onClick={() => {
              if (interactive && onCellClick) onCellClick(x, y);
            }}
            onMouseEnter={() => {
              if (interactive && onCellHover) onCellHover(x, y);
            }}
          >
            {isDestroyed && !shot && (
               <div className="w-full h-full flex items-center justify-center text-xs">🔥</div>
            )}
            {shot && shot.isHit && (
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-3 h-3 bg-red-900 rounded-full animate-pulse"></div>
              </div>
            )}
            {shot && !shot.isHit && (
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-2 h-2 bg-white/50 rounded-full"></div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
