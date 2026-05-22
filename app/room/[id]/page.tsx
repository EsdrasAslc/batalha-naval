'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Room, Ship, Player, INITIAL_SHIPS } from '@/lib/types';
import { Grid } from '@/components/Grid';
import { ShipPlacer } from '@/components/ShipPlacer';
import { soundEngine } from '@/lib/sounds';

export default function RoomPage() {
  const params = useParams();
  const roomId = typeof params?.id === 'string' ? params.id.toUpperCase() : '';
  const router = useRouter();
  
  const [room, setRoom] = useState<Room | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [shooting, setShooting] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(60);
  const [localTimeRemaining, setLocalTimeRemaining] = useState(300);
  const [showMyBoard, setShowMyBoard] = useState(true);
  const [notification, setNotification] = useState<{text: string, type: 'hit' | 'miss' | 'destroy'} | null>(null);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    const pid = localStorage.getItem('playerId');
    if (!pid) {
      router.push('/');
      return;
    }
    setPlayerId(pid);
  }, [router]);

  useEffect(() => {
    if (!playerId) return;

    let interval: NodeJS.Timeout;

    const fetchRoom = async () => {
      try {
        const res = await fetch(`/api/rooms/${roomId}?playerId=${playerId}`, { headers: { 'ngrok-skip-browser-warning': 'true' }, cache: 'no-store' });
        if (!res.ok) {
          if (res.status === 404) setError('Sala não encontrada.');
          return;
        }
        const data = await res.json();
        setRoom(data);
        if (data.status === 'playing' && data.turn === playerId) {
          const activePlayer = data.players.find((p: Player) => p.id === data.turn);
          if (activePlayer) {
            setLocalTimeRemaining(activePlayer.timeRemaining);
          }
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchRoom();
    interval = setInterval(fetchRoom, 2000);

    return () => clearInterval(interval);
  }, [roomId, playerId]);

  useEffect(() => {
    // Timer for placing phase
    if (room?.status === 'placing' && timeRemaining > 0) {
      const t = setTimeout(() => setTimeRemaining(prev => prev - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [room?.status, timeRemaining]);

  useEffect(() => {
    // Timer for playing phase
    if (room?.status === 'playing' && room.turn === playerId && localTimeRemaining > 0) {
      const t = setTimeout(() => setLocalTimeRemaining(prev => prev - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [room?.status, room?.turn, playerId, localTimeRemaining]);

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="bg-slate-900 p-8 rounded-xl border border-red-500/30 text-center">
          <h2 className="text-2xl font-bold text-red-400 mb-4">{error}</h2>
          <button onClick={() => router.push('/')} className="text-blue-400 hover:text-blue-300 underline">Voltar para o início</button>
        </div>
      </div>
    );
  }

  if (!room || !playerId) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-blue-400 font-medium">Conectando ao quartel general...</p>
        </div>
      </div>
    );
  }

  const me = room.players.find((p: Player) => p.id === playerId);
  const opponent = room.players.find((p: Player) => p.id !== playerId);

  if (!me) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="bg-slate-900 p-8 rounded-xl text-center">
          <p className="text-xl text-white mb-4">Você não está nesta sala.</p>
          <button onClick={() => router.push('/')} className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg">Voltar</button>
        </div>
      </div>
    );
  }

  const handleReady = async (ships: Ship[]) => {
    try {
      await fetch(`/api/rooms/${roomId}/ready`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
        body: JSON.stringify({ playerId, ships }),
      });
      // We rely on polling to update the UI
    } catch (error) {
      alert('Erro ao enviar frota');
    }
  };

  const handleShoot = async (x: number, y: number) => {
    if (room.turn !== playerId || shooting || room.status !== 'playing') return;
    
    // Check if already shot
    if (me.shots.some(s => s.x === x && s.y === y)) return;

    setShooting(true);
    try {
      const res = await fetch(`/api/rooms/${roomId}/shoot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
        body: JSON.stringify({ playerId, x, y }),
      });
      const data = await res.json();
      
      if (data.success) {
        if (data.destroyedShip) {
           soundEngine.playDestroyed();
           setNotification({ text: `VOCÊ AFUNDOU UM NAVIO! Jogue Novamente!`, type: 'destroy' });
           setTimeout(() => setNotification(null), 3000);
        } else if (data.hit) {
           soundEngine.playHit();
           setNotification({ text: 'ACERTOU! Jogue Novamente!', type: 'hit' });
           setTimeout(() => setNotification(null), 2000);
        } else {
           soundEngine.playMiss();
           setNotification({ text: 'Água...', type: 'miss' });
           setTimeout(() => setNotification(null), 2000);
        }
      }
    } catch (error) {
      alert('Erro ao realizar o disparo');
    }
    setShooting(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-xl md:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
            Batalha Naval
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-400">Comandante: <strong className="text-white">{me.name}</strong></span>
            <div className="bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-lg flex items-center gap-2">
              <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">Sala</span>
              <span className="font-mono font-bold text-cyan-400 tracking-widest">{roomId}</span>
            </div>
          </div>
        </div>
      </header>

      {notification && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 animate-bounce">
          <div className={`px-6 py-3 rounded-full font-bold text-white shadow-2xl border-2 ${
            notification.type === 'destroy' ? 'bg-red-600 border-yellow-400 text-xl' :
            notification.type === 'hit' ? 'bg-orange-500 border-white' :
            'bg-blue-500 border-blue-300'
          }`}>
            {notification.text}
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto p-4 md:p-8 mt-4">
        {room.status === 'waiting' && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-24 h-24 mb-8 relative">
              <div className="absolute inset-0 border-t-4 border-blue-500 rounded-full animate-spin"></div>
              <div className="absolute inset-2 border-r-4 border-cyan-400 rounded-full animate-spin animation-delay-150"></div>
              <div className="absolute inset-4 border-b-4 border-blue-300 rounded-full animate-spin animation-delay-300"></div>
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Aguardando Oponente</h2>
            <p className="text-slate-400 text-lg mb-8">Envie o código da sala para seu amigo:</p>
            <div className="bg-slate-900 border-2 border-slate-700 p-6 rounded-2xl flex items-center gap-6 cursor-pointer hover:border-cyan-500/50 transition-colors" onClick={() => {navigator.clipboard.writeText(roomId); alert('Código copiado!')}}>
              <span className="text-5xl font-mono font-black text-white tracking-[0.2em]">{roomId}</span>
              <div className="p-3 bg-slate-800 rounded-xl hover:bg-slate-700 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-400"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
              </div>
            </div>
          </div>
        )}

        {room.status === 'placing' && (
          <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-8 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
              <h2 className="text-2xl font-bold text-white">Preparar Defesas</h2>
              <div className="text-right">
                <p className="text-sm text-slate-400">Tempo restante</p>
                <p className={`text-2xl font-mono font-bold ${timeRemaining <= 10 ? 'text-red-500 animate-pulse' : 'text-cyan-400'}`}>
                  00:{timeRemaining.toString().padStart(2, '0')}
                </p>
              </div>
            </div>

            {me.ready ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Frota Posicionada</h3>
                <p className="text-slate-400">Aguardando {opponent?.name || 'oponente'} posicionar a dele...</p>
              </div>
            ) : (
              <ShipPlacer onReady={handleReady} />
            )}
          </div>
        )}

        {room.status === 'playing' && opponent && (
          <div className="animate-fade-in">
            <div className={`mb-8 p-4 rounded-xl border flex items-center justify-between ${room.turn === playerId ? 'bg-green-900/20 border-green-500/50' : 'bg-orange-900/20 border-orange-500/50'}`}>
              <div>
                <h2 className="text-xl font-bold text-white">
                  {room.turn === playerId ? '🎯 Seu Turno! Fogo à Vontade!' : '🛡️ Turno do Oponente... Aguarde'}
                </h2>
                <p className="text-slate-400 text-sm mt-1">
                  {room.turn === playerId ? 'Selecione um alvo no radar inimigo.' : `Aguardando o disparo de ${opponent.name}.`}
                </p>
              </div>
              <div className="flex gap-4">
                 <div className="text-center px-4 py-2 bg-slate-900 rounded-lg">
                    <p className="text-xs text-slate-400">Tempo Restante</p>
                    <p className={`text-xl font-bold font-mono ${localTimeRemaining <= 30 ? 'text-red-500 animate-pulse' : 'text-cyan-400'}`}>
                      {formatTime(room.turn === playerId ? localTimeRemaining : (room.players.find((p: Player) => p.id === room.turn)?.timeRemaining || 0))}
                    </p>
                 </div>
                 <div className="text-center px-4 py-2 bg-slate-900 rounded-lg hidden sm:block">
                    <p className="text-xs text-slate-400">Seus Acertos</p>
                    <p className="text-xl font-bold text-green-400">{me.shots.filter(s => s.isHit).length}</p>
                 </div>
              </div>
            </div>

            {/* Missing Ships Legend (Moved above the boards) */}
            <div className="flex flex-col items-center mb-8">
               <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Frota Inimiga Restante</p>
               <div className="flex flex-wrap gap-6 justify-center bg-slate-900/80 px-6 py-4 rounded-xl border border-slate-700">
                  {INITIAL_SHIPS.map((shipConfig, index) => {
                     const isSunk = opponent.ships.some(s => s.type === shipConfig.type && s.hits >= s.size);
                     return (
                        <div key={index} className={`flex items-center gap-2 ${isSunk ? 'opacity-30 grayscale' : ''}`}>
                          <div className="flex gap-0.5">
                            {Array.from({ length: shipConfig.size }).map((_, i) => (
                              <div key={i} className={`w-4 h-4 sm:w-5 sm:h-5 rounded-sm ${isSunk ? 'bg-red-500' : 'bg-slate-500'}`}></div>
                            ))}
                          </div>
                          {isSunk && <span className="text-xs text-red-400 ml-1">✖</span>}
                        </div>
                     );
                  })}
               </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8">
              {/* My Board */}
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-4 mb-4">
                  <h3 className="text-lg font-bold text-blue-300 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                    Suas Águas
                  </h3>
                  <button 
                    onClick={() => setShowMyBoard(!showMyBoard)} 
                    className="text-slate-400 hover:text-white bg-slate-800 p-1.5 rounded-md transition-colors"
                    title={showMyBoard ? 'Ocultar tabuleiro' : 'Mostrar tabuleiro'}
                  >
                    {showMyBoard ? (
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    )}
                  </button>
                </div>
                {showMyBoard ? (
                  <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-700 shadow-xl pointer-events-none relative">
                    {room.turn !== playerId && (
                      <div className="absolute inset-0 z-10 flex items-center justify-center bg-red-900/10 rounded-xl animate-pulse">
                        <div className="absolute w-full h-[2px] bg-red-500/30 animate-[scan_2s_ease-in-out_infinite]"></div>
                      </div>
                    )}
                    <Grid size={10} ships={me.ships} shots={opponent.shots} />
                  </div>
                ) : (
                  <div className="bg-slate-900/50 p-4 rounded-xl border border-dashed border-slate-700 w-[300px] h-[300px] flex items-center justify-center text-slate-500">
                    Tabuleiro Oculto
                  </div>
                )}
              </div>

              {/* Opponent Board */}
              <div className="flex flex-col items-center">
                <h3 className="text-lg font-bold text-red-400 mb-4 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
                  Radar Inimigo ({opponent.name})
                </h3>
                <div className="flex gap-4 w-full justify-center">
                  <div className={`bg-slate-900/80 p-4 rounded-xl border shadow-xl transition-all duration-300 ${room.turn === playerId ? 'border-green-500/50 shadow-green-900/20' : 'border-slate-700 opacity-75'}`}>
                    <Grid 
                      size={10} 
                      ships={opponent.ships} 
                      shots={me.shots} 
                      hideShips={true}
                      interactive={room.turn === playerId}
                      onCellClick={handleShoot}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {room.status === 'finished' && (
          <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
            {room.winner === playerId ? (
              <div className="text-center bg-green-900/20 border-2 border-green-500 p-12 rounded-3xl w-full max-w-2xl">
                <div className="text-6xl mb-6">🏆</div>
                <h2 className="text-4xl font-extrabold text-green-400 mb-4">VITÓRIA!</h2>
                <p className="text-xl text-green-200 mb-8">Parabéns Comandante {me.name}, você afundou a frota inimiga!</p>
                <button onClick={() => router.push(room.tournamentId ? `/tournament/${room.tournamentId}` : '/')} className="bg-green-500 hover:bg-green-400 text-slate-900 font-bold px-8 py-3 rounded-lg text-lg transition-transform hover:scale-105">
                  {room.tournamentId ? 'Voltar ao Torneio' : 'Jogar Novamente'}
                </button>
              </div>
            ) : (
              <div className="text-center bg-red-900/20 border-2 border-red-500 p-12 rounded-3xl w-full max-w-2xl">
                <div className="text-6xl mb-6">💥</div>
                <h2 className="text-4xl font-extrabold text-red-400 mb-4">DERROTA</h2>
                <p className="text-xl text-red-200 mb-8">A frota de {opponent?.name} foi superior desta vez.</p>
                <button onClick={() => router.push(room.tournamentId ? `/tournament/${room.tournamentId}` : '/')} className="bg-red-600 hover:bg-red-500 text-white font-bold px-8 py-3 rounded-lg text-lg transition-transform hover:scale-105">
                  {room.tournamentId ? 'Voltar ao Torneio' : 'Tentar Novamente'}
                </button>
              </div>
            )}
            
            <div className="mt-12 text-center w-full">
               <h3 className="text-2xl font-bold text-slate-300 mb-8">Visão Final do Campo de Batalha</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8 opacity-75">
                  <div className="flex flex-col items-center">
                    <p className="mb-2 text-blue-300 font-medium">Seus Navios</p>
                    <Grid size={10} ships={me.ships} shots={opponent?.shots || []} />
                  </div>
                  <div className="flex flex-col items-center">
                    <p className="mb-2 text-red-300 font-medium">Navios de {opponent?.name}</p>
                    <Grid size={10} ships={opponent?.ships || []} shots={me.shots} hideShips={false} />
                  </div>
               </div>
            </div>
          </div>
        )}
      </main>

      <style jsx global>{`
        @keyframes scan {
          0% { transform: translateY(-100%); }
          50% { transform: translateY(500%); }
          100% { transform: translateY(-100%); }
        }
        .animate-fade-in {
          animation: fadeIn 0.5s ease-out forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
