'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'classic' | 'tournament'>('classic');
  const router = useRouter();

  useEffect(() => {
    if (!localStorage.getItem('playerId')) {
      localStorage.setItem('playerId', Math.random().toString(36).substring(2, 15));
    }
  }, []);

  const handleCreate = async () => {
    if (!playerName.trim()) return alert('Digite seu nome!');
    setLoading(true);
    const playerId = localStorage.getItem('playerId');

    const endpoint = mode === 'classic' ? '/api/rooms' : '/api/tournaments';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
        body: JSON.stringify({ playerId, playerName }),
      });
      const data = await res.json();
      if (data.roomId || data.tournamentId) {
        const id = data.roomId || data.tournamentId;
        router.push(mode === 'classic' ? `/room/${id}` : `/tournament/${id}`);
      } else {
        alert(data.error);
      }
    } catch (error) {
      alert(`Erro ao criar ${mode === 'classic' ? 'sala' : 'torneio'}`);
    }
    setLoading(false);
  };

  const handleJoin = async () => {
    if (!playerName.trim()) return alert('Digite seu nome!');
    if (!roomCode.trim()) return alert('Digite o código!');
    setLoading(true);
    const playerId = localStorage.getItem('playerId');

    const endpoint = mode === 'classic' ? `/api/rooms/${roomCode}/join` : `/api/tournaments/${roomCode}/join`;

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
        body: JSON.stringify({ playerId, playerName }),
      });
      const data = await res.json();
      if (data.success) {
        router.push(mode === 'classic' ? `/room/${roomCode}` : `/tournament/${roomCode}`);
      } else {
        alert(data.error || 'Erro ao entrar');
      }
    } catch (error) {
      alert('Erro ao entrar');
    }
    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 pointer-events-none"></div>
      <div className="z-10 bg-slate-900/80 p-8 rounded-2xl border border-slate-800 shadow-2xl backdrop-blur-md max-w-md w-full">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300 mb-2">Batalha Naval</h1>
          <p className="text-slate-400">Jogue online com seus amigos!</p>
        </div>

        <div className="flex bg-slate-800 p-1 rounded-lg mb-6">
          <button
            onClick={() => setMode('classic')}
            className={`flex-1 py-2 text-sm font-bold rounded-md transition-colors ${mode === 'classic' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Modo Clássico
          </button>
          <button
            onClick={() => setMode('tournament')}
            className={`flex-1 py-2 text-sm font-bold rounded-md transition-colors ${mode === 'tournament' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Torneio Suíço
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Seu Nome de Comandante</label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder-slate-500"
              placeholder="Ex: Almirante Silva"
            />
          </div>

          <div className="pt-4 border-t border-slate-800">
            <button
              onClick={handleCreate}
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold py-3 px-4 rounded-lg shadow-lg shadow-blue-500/20 transition-all transform hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? 'Carregando...' : mode === 'classic' ? 'Criar Nova Sala' : 'Criar Novo Torneio'}
            </button>
          </div>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-slate-800"></div>
            <span className="flex-shrink-0 mx-4 text-slate-500 text-sm">OU</span>
            <div className="flex-grow border-t border-slate-800"></div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-300 mb-1">Entrar em {mode === 'classic' ? 'uma Sala' : 'um Torneio'}</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all placeholder-slate-500 uppercase font-mono"
                placeholder="CÓDIGO"
                maxLength={6}
              />
              <button
                onClick={handleJoin}
                disabled={loading}
                className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-6 rounded-lg transition-all shadow-lg hover:shadow-slate-500/20 active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
              >
                Entrar
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
