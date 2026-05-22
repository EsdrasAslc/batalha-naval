'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Tournament, TournamentPlayer, TournamentMatch } from '@/lib/types';

export default function TournamentPage() {
  const params = useParams();
  const tournamentId = typeof params?.id === 'string' ? params.id.toUpperCase() : '';
  const router = useRouter();
  
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [error, setError] = useState('');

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

    const fetchTournament = async () => {
      try {
        const res = await fetch(`/api/tournaments/${tournamentId}`, { headers: { 'ngrok-skip-browser-warning': 'true' }, cache: 'no-store' });
        if (!res.ok) {
          if (res.status === 404) setError('Torneio não encontrado.');
          return;
        }
        const data = await res.json();
        setTournament(data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchTournament();
    interval = setInterval(fetchTournament, 2000);

    return () => clearInterval(interval);
  }, [tournamentId, playerId]);

  const handleStart = async () => {
    try {
      const res = await fetch(`/api/tournaments/${tournamentId}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
        body: JSON.stringify({ playerId }),
      });
      const data = await res.json();
      if (!data.success) {
        alert(data.error);
      }
    } catch (error) {
      alert('Erro ao iniciar torneio');
    }
  };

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

  if (!tournament || !playerId) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-blue-400 font-medium">Conectando ao lobby do torneio...</p>
        </div>
      </div>
    );
  }

  const isHost = tournament.hostId === playerId;
  const me = tournament.players.find(p => p.id === playerId);
  const myMatch = tournament.matches.find(m => m.round === tournament.currentRound && (m.player1Id === playerId || m.player2Id === playerId));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-xl md:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
            🏆 Torneio
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-400">Comandante: <strong className="text-white">{me?.name}</strong></span>
            <div className="bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-lg flex items-center gap-2">
              <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">Lobby</span>
              <span className="font-mono font-bold text-cyan-400 tracking-widest">{tournamentId}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 md:p-8 mt-4">
        {tournament.status === 'waiting' && (
          <div className="flex flex-col items-center py-10 animate-fade-in">
            <h2 className="text-3xl font-bold text-white mb-2">Lobby do Torneio</h2>
            <p className="text-slate-400 mb-8">Envie o código para seus amigos entrarem.</p>

            <div className="bg-slate-900 border-2 border-slate-700 p-6 rounded-2xl flex items-center gap-6 cursor-pointer hover:border-cyan-500/50 transition-colors mb-12" onClick={() => {navigator.clipboard.writeText(tournamentId); alert('Código copiado!')}}>
              <span className="text-5xl font-mono font-black text-white tracking-[0.2em]">{tournamentId}</span>
              <div className="p-3 bg-slate-800 rounded-xl hover:bg-slate-700 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-400"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
              </div>
            </div>

            <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
              <div className="bg-slate-800 px-6 py-4 border-b border-slate-700 flex justify-between items-center">
                <h3 className="font-bold text-white">Jogadores ({tournament.players.length})</h3>
              </div>
              <ul className="divide-y divide-slate-800">
                {tournament.players.map((p, index) => (
                  <li key={p.id} className="px-6 py-4 flex items-center gap-4">
                    <span className="text-slate-500 font-mono">{index + 1}.</span>
                    <span className="text-white font-medium">{p.name}</span>
                    {p.id === tournament.hostId && <span className="text-xs bg-yellow-500/20 text-yellow-500 px-2 py-1 rounded">Anfitrião</span>}
                    {p.id === playerId && <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded">Você</span>}
                  </li>
                ))}
              </ul>
            </div>

            {isHost && (
              <div className="mt-8">
                <button
                  onClick={handleStart}
                  className="bg-green-600 hover:bg-green-500 text-white font-bold py-4 px-12 rounded-xl shadow-lg shadow-green-600/20 transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
                  disabled={tournament.players.length < 4 || tournament.players.length % 2 !== 0}
                >
                  Iniciar Torneio
                </button>
                {(tournament.players.length < 4 || tournament.players.length % 2 !== 0) && (
                  <p className="text-sm text-red-400 mt-3 text-center">São necessários no mínimo 4 jogadores, e o total deve ser par.</p>
                )}
              </div>
            )}
            {!isHost && (
              <div className="mt-8 text-center text-slate-400">
                <p>Aguardando o anfitrião iniciar o torneio...</p>
              </div>
            )}
          </div>
        )}

        {(tournament.status === 'playing' || tournament.status === 'finished') && (
          <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {tournament.status === 'finished' ? (
                <div className="bg-green-900/20 border-2 border-green-500 p-8 rounded-2xl text-center">
                  <h2 className="text-4xl font-extrabold text-green-400 mb-2">Torneio Encerrado!</h2>
                  <p className="text-green-200">Veja o campeão na tabela de classificação.</p>
                  <button onClick={() => router.push('/')} className="mt-6 bg-slate-800 hover:bg-slate-700 text-white px-6 py-2 rounded-lg">Voltar ao Início</button>
                </div>
              ) : (
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-white">Rodada Atual ({tournament.currentRound}/{tournament.totalRounds})</h2>
                    {myMatch && myMatch.status === 'playing' && (
                      <button 
                        onClick={() => router.push(`/room/${myMatch.id}`)}
                        className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-bold animate-pulse shadow-lg shadow-blue-500/20"
                      >
                        Ir para minha Partida
                      </button>
                    )}
                  </div>
                  
                  <div className="space-y-4">
                    {tournament.matches.filter(m => m.round === tournament.currentRound).map(match => {
                      const p1 = tournament.players.find(p => p.id === match.player1Id);
                      const p2 = tournament.players.find(p => p.id === match.player2Id);
                      
                      return (
                        <div key={match.id} className="bg-slate-800 p-4 rounded-xl flex items-center justify-between border border-slate-700">
                          <div className={`flex-1 text-right font-bold ${match.winnerId === p1?.id ? 'text-green-400' : 'text-slate-300'}`}>
                            {p1?.name} {p1?.id === playerId && '(Você)'}
                          </div>
                          <div className="px-6 flex flex-col items-center">
                            <span className="text-sm font-bold text-slate-500">VS</span>
                            <span className="text-xs mt-1 px-2 py-0.5 rounded bg-slate-900 text-slate-400">
                              {match.status === 'finished' ? 'Finalizado' : 'Em Andamento'}
                            </span>
                          </div>
                          <div className={`flex-1 text-left font-bold ${match.winnerId === p2?.id ? 'text-green-400' : 'text-slate-300'}`}>
                            {p2?.name} {p2?.id === playerId && '(Você)'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {(!myMatch || myMatch.status === 'finished') && (
                    <div className="mt-8 text-center p-4 bg-slate-800/50 rounded-lg">
                      <p className="text-slate-400">Sua partida já terminou. Aguardando os outros jogadores finalizarem para iniciar a próxima rodada.</p>
                      <div className="mt-4 flex justify-center gap-2">
                         <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                         <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                         <div className="w-2 h-2 bg-blue-300 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="lg:col-span-1">
              <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden sticky top-24">
                <div className="bg-slate-800 px-6 py-4 border-b border-slate-700">
                  <h3 className="font-bold text-white">Classificação</h3>
                </div>
                <ul className="divide-y divide-slate-800">
                  {[...tournament.players].sort((a, b) => b.score !== a.score ? b.score - a.score : a.timeUsed - b.timeUsed).map((p, index) => (
                    <li key={p.id} className={`px-6 py-4 flex items-center justify-between ${p.id === playerId ? 'bg-blue-900/10' : ''}`}>
                      <div className="flex items-center gap-3">
                        <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${
                          index === 0 ? 'bg-yellow-500 text-yellow-900' : 
                          index === 1 ? 'bg-slate-300 text-slate-800' : 
                          index === 2 ? 'bg-amber-700 text-white' : 
                          'text-slate-500'
                        }`}>
                          {index + 1}
                        </span>
                        <div className="flex flex-col">
                          <span className={`font-medium ${p.id === playerId ? 'text-blue-400' : 'text-white'}`}>{p.name}</span>
                          <span className="text-xs text-slate-500">Tempo: {Math.floor(p.timeUsed / 60)}m {p.timeUsed % 60}s</span>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-cyan-400">{p.score} pts</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>

      <style jsx global>{`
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
