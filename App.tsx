
import React, { useState, useEffect } from 'react';
import {
  ARCHETYPES,
  INITIAL_DECK,
  ALGORITHM_PROFILES,
  SCENARIOS
} from './constants';
import {
  GameState,
  Player,
  GameCard,
  Archetype,
  AlgorithmProfile,
  Scenario,
  ArchetypeId
} from './types';
import { CardDisplay } from './components/CardDisplay';
import { StatBar } from './components/StatBar';
import { generateNarrative } from './services/geminiService';
import DataRain from './components/DataRain';
import { CountUp } from './components/CountUp';

const WIN_POWER = 100;

interface CombatText {
  id: string;
  text: string;
  color: string;
  x: number; // percentage left
  y: number; // percentage top
}

export default function App() {
  const [phase, setPhase] = useState<'intro' | 'scenario' | 'selection' | 'playing' | 'gameover'>('intro');
  const [gameState, setGameState] = useState<GameState>({
    players: [],
    currentPlayerIndex: 0,
    turn: 1,
    activeAlgorithm: null,
    activeScenario: null,
    logs: [],
    isGameOver: false,
    metaMetrics: { compliance: 0, exploitation: 0, distortion: 0 }
  });
  const [combatTexts, setCombatTexts] = useState<CombatText[]>([]);
  const [loadingNarrative, setLoadingNarrative] = useState(false);
  const [screenShake, setScreenShake] = useState(false);
  const [isProcessingAI, setIsProcessingAI] = useState(false);
  const [focusedCardId, setFocusedCardId] = useState<string | null>(null);

  const startScenarioSelect = () => setPhase('scenario');

  const selectScenario = (scenario: Scenario) => {
    setGameState(prev => ({ ...prev, activeScenario: scenario }));
    setPhase('selection');
  };

  const resetGame = () => {
    setGameState({
      players: [],
      currentPlayerIndex: 0,
      turn: 1,
      activeAlgorithm: null,
      activeScenario: null,
      logs: [],
      isGameOver: false,
      metaMetrics: { compliance: 0, exploitation: 0, distortion: 0 }
    });
    setPhase('intro');
  };

  const selectArchetype = (archetype: Archetype) => {
    const sc = gameState.activeScenario!;
    const mainPlayer: Player = {
      id: 'player-1',
      archetype,
      powerProximity: 10,
      publicTrust: sc.startingModifiers.publicTrust ?? 50,
      mediaFavor: sc.startingModifiers.mediaFavor ?? 40,
      economicStability: sc.startingModifiers.economicStability ?? 50,
      hand: INITIAL_DECK.sort(() => Math.random() - 0.5).slice(0, 4)
    };

    const aiPlayer: Player = {
      id: 'player-2',
      archetype: ARCHETYPES.find(a => a.id !== archetype.id)!,
      powerProximity: 15,
      publicTrust: 50,
      mediaFavor: 40,
      economicStability: 50,
      hand: INITIAL_DECK.sort(() => Math.random() - 0.5).slice(4, 8)
    };

    const randomAlgo = ALGORITHM_PROFILES[Math.floor(Math.random() * ALGORITHM_PROFILES.length)];

    setGameState(prev => ({
      ...prev,
      players: [mainPlayer, aiPlayer],
      activeAlgorithm: randomAlgo,
      logs: [`SCENARIO: ${sc.title}`, `ALGORITHM: ${randomAlgo.name} (${randomAlgo.personality})`, `SYSTEM PHYSICS: GRAVITY LOADED.`]
    }));
    setPhase('playing');
  };

  const calculatePhysics = (baseChange: number, player: Player, algorithm: AlgorithmProfile) => {
    // Gravity (Trust) dampens. Anti-Gravity (Media) lifts.
    // Base formula: Gain * (1 + MediaBonus - TrustPenalty)
    const trustPenalty = player.publicTrust / 100;
    const mediaBonus = player.mediaFavor / 100;

    // Archetype specific modifiers
    let gravityModifier = 1.0;
    if (player.archetype.id === ArchetypeId.Technocrat) gravityModifier = 0.5;

    let liftModifier = 1.0;
    if (player.archetype.id === ArchetypeId.MediaDarling) liftModifier = 2.0;

    const modifiedChange = baseChange * (1 + (mediaBonus * liftModifier) - (trustPenalty * gravityModifier));
    return Math.round(modifiedChange);
  };

  const executeTurn = async (card: GameCard, playerIndex: number) => {
    const updatedPlayers = [...gameState.players];
    const p = updatedPlayers[playerIndex];
    const opponentIndex = (playerIndex + 1) % updatedPlayers.length;
    const opponent = updatedPlayers[opponentIndex];
    const algo = gameState.activeAlgorithm!;

    const narrative = await generateNarrative(card, p);

    // Physics + Algorithm Bias
    const algoMultiplier = algo.bias(card, p);
    const physicsChange = calculatePhysics(card.powerChange, p, algo);
    const finalPowerChange = Math.round(physicsChange * algoMultiplier);

    // Spawn Floating Text for Power
    const isPlayer = playerIndex === 0;
    const powerColor = finalPowerChange > 0 ? 'text-cyan-400' : 'text-red-500';
    const newText: CombatText = {
      id: Math.random().toString(),
      text: `${finalPowerChange > 0 ? '+' : ''}${finalPowerChange}% POWER`,
      color: powerColor,
      x: isPlayer ? 40 : 60, // Slightly offset
      y: 40
    };

    // Additional Text for Stat Changes
    const extraTexts: CombatText[] = [];
    if (card.statChanges.publicTrust) {
      extraTexts.push({
        id: Math.random().toString(),
        text: `${card.statChanges.publicTrust > 0 ? '+' : ''}${card.statChanges.publicTrust} Trust`,
        color: card.statChanges.publicTrust > 0 ? 'text-blue-400' : 'text-zinc-500',
        x: isPlayer ? 35 : 65,
        y: 50
      });
    }
    if (card.statChanges.mediaFavor) {
      extraTexts.push({
        id: Math.random().toString(),
        text: `${card.statChanges.mediaFavor > 0 ? '+' : ''}${card.statChanges.mediaFavor} Media`,
        color: card.statChanges.mediaFavor > 0 ? 'text-purple-400' : 'text-zinc-500',
        x: isPlayer ? 45 : 55,
        y: 55
      });
    }

    setCombatTexts(prev => [...prev, newText, ...extraTexts]);

    // Cleanup text after animation
    setTimeout(() => {
      setCombatTexts(prev => prev.filter(ct => ct.id !== newText.id));
    }, 1500);

    p.powerProximity = Math.max(0, p.powerProximity + finalPowerChange);

    // Trigger Screen Shake on high impact
    if (Math.abs(finalPowerChange) > 15) {
      setScreenShake(true);
      setTimeout(() => setScreenShake(false), 400);
    }

    // Update Stats
    p.publicTrust = Math.min(100, Math.max(0, p.publicTrust + (card.statChanges.publicTrust || 0)));
    p.mediaFavor = Math.min(100, Math.max(0, p.mediaFavor + (card.statChanges.mediaFavor || 0)));
    p.economicStability = Math.min(100, Math.max(0, p.economicStability + (card.statChanges.economicStability || 0)));

    // Meta-metrics
    const metaUpdate = {
      compliance: Math.min(100, gameState.metaMetrics.compliance + (p.publicTrust > 50 ? 2 : -1)),
      exploitation: Math.min(100, gameState.metaMetrics.exploitation + (finalPowerChange > 10 ? 5 : 1)),
      distortion: Math.min(100, gameState.metaMetrics.distortion + (p.mediaFavor > 70 ? 4 : 1))
    };

    p.hand = p.hand.filter(c => c.id !== card.id);
    const newCard = INITIAL_DECK[Math.floor(Math.random() * INITIAL_DECK.length)];
    p.hand.push({ ...newCard, id: Math.random().toString() });

    const logEntry = playerIndex === 0
      ? `Local Node utilized ${card.name}. Yield: ${finalPowerChange}% Mandate.`
      : `External Node utilized ${card.name}. Yield: ${finalPowerChange}% Mandate.`;

    const newLogs = [logEntry, narrative, ...gameState.logs].slice(0, 15);

    if (p.powerProximity >= WIN_POWER) {
      setGameState(prev => ({ ...prev, players: updatedPlayers, isGameOver: true, logs: newLogs, metaMetrics: metaUpdate }));
      setPhase('gameover');
    } else {
      setGameState(prev => ({
        ...prev,
        players: updatedPlayers,
        currentPlayerIndex: opponentIndex,
        turn: prev.turn + 1,
        logs: newLogs,
        metaMetrics: metaUpdate
      }));
    }
  };

  const playCard = async (card: GameCard) => {
    if (gameState.currentPlayerIndex !== 0 || loadingNarrative || isProcessingAI) return;
    setLoadingNarrative(true);
    await executeTurn(card, 0);
    setLoadingNarrative(false);
    setFocusedCardId(null);
  };

  useEffect(() => {
    if (gameState.currentPlayerIndex === 1 && !gameState.isGameOver && !isProcessingAI) {
      setIsProcessingAI(true);
      const timer = setTimeout(async () => {
        const aiPlayer = gameState.players[1];
        const algo = gameState.activeAlgorithm!;
        // AI selects move with highest biased yield
        const bestCard = aiPlayer.hand.reduce((prev, curr) => {
          const prevYield = calculatePhysics(prev.powerChange, aiPlayer, algo) * algo.bias(prev, aiPlayer);
          const currYield = calculatePhysics(curr.powerChange, aiPlayer, algo) * algo.bias(curr, aiPlayer);
          return prevYield > currYield ? prev : curr;
        });
        await executeTurn(bestCard, 1);
        setIsProcessingAI(false);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [gameState.currentPlayerIndex, gameState.isGameOver]);

  const renderIntro = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center bg-[#020202] relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(circle,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:20px_20px]" />
      <div className="max-w-4xl space-y-12 relative z-10">
        <h1 className="text-8xl md:text-9xl font-black uppercase tracking-tighter glitch-text border-b-8 border-white pb-4">BIAS</h1>
        <p className="text-zinc-500 mono uppercase tracking-[0.4em] text-sm">Subjective Reality Simulation // V.1.0.0</p>
        <button
          onClick={startScenarioSelect}
          className="bg-white text-black px-12 py-4 font-black uppercase hover:bg-cyan-400 transition-all active:scale-95"
        >
          Begin Protocol
        </button>
      </div>
    </div>
  );

  const renderScenarioSelect = () => (
    <div className="min-h-screen p-12 max-w-5xl mx-auto flex flex-col justify-center gap-12">
      <div className="border-l-4 border-zinc-800 pl-6">
        <h3 className="text-[10px] mono uppercase text-zinc-500 tracking-widest mb-2">Phase 00: Scenario Load</h3>
        <h2 className="text-5xl font-black uppercase tracking-tighter">Choose Your System State</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {SCENARIOS.map(s => (
          <button
            key={s.id}
            onClick={() => selectScenario(s)}
            className="p-8 border border-zinc-800 bg-zinc-900/20 text-left hover:border-white transition-all group"
          >
            <h4 className="text-xl font-bold uppercase mb-4 mono text-white group-hover:text-cyan-400">{s.title}</h4>
            <p className="text-xs text-zinc-500 leading-relaxed mb-6 font-serif italic">"{s.briefing}"</p>
            <div className="text-[9px] mono text-zinc-600 uppercase">Load_Config &gt;&gt; Authorized</div>
          </button>
        ))}
      </div>
    </div>
  );

  const renderSelection = () => (
    <div className="p-12 max-w-7xl mx-auto min-h-screen flex flex-col justify-center">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4 border-l-4 border-zinc-800 pl-6">
        <div>
          <h3 className="text-[10px] mono uppercase tracking-widest text-zinc-500 mb-2">Phase 01: Agent Calibration</h3>
          <h2 className="text-5xl font-black uppercase tracking-tighter">Select Local Node</h2>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {ARCHETYPES.map(a => (
          <button key={a.id} onClick={() => selectArchetype(a)} className="p-6 border-2 border-zinc-800 bg-zinc-900/20 text-left hover:border-white transition-all">
            <div className={`w-full h-1 mb-6 ${a.color}`} />
            <h3 className="text-xl font-bold uppercase mb-2 mono">{a.name}</h3>
            <p className="text-zinc-500 text-xs mb-6 h-12 leading-tight">{a.description}</p>
            <div className="p-4 bg-black/40 border border-zinc-800/50">
              <span className="text-[9px] font-black text-zinc-600 uppercase mb-2 block tracking-widest">Intrinsic Law</span>
              <p className="text-[11px] text-zinc-300 mono leading-snug">{a.bonus}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const renderPlaying = () => {
    const player = gameState.players[0];
    const opponent = gameState.players[1];
    const isMyTurn = gameState.currentPlayerIndex === 0;
    const algo = gameState.activeAlgorithm!;

    return (
      <div className={`min-h-screen flex flex-col bg-[#050505] text-zinc-300 font-sans selection:bg-cyan-500 selection:text-black relative ${screenShake ? 'shake-screen' : ''}`}>
        <DataRain />
        <div className="fixed inset-0 bg-cyber-grid pointer-events-none z-0 opacity-50" />
        <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(6,182,212,0.05),transparent_70%)] z-0" />

        {/* Header bar */}
        <div className="border-b border-zinc-800 px-8 py-4 flex justify-between items-center bg-black/80 backdrop-blur-lg sticky top-0 z-50">
          <div className="flex items-center gap-10">
            <div className="flex flex-col">
              <span className="text-[9px] mono text-zinc-500 uppercase tracking-widest">Architecture</span>
              <span className="text-xl font-black uppercase tracking-tighter text-white">{algo.name}</span>
            </div>
            <div className="w-px h-8 bg-zinc-800" />
            <div className="flex flex-col">
              <span className="text-[9px] mono text-zinc-500 uppercase tracking-widest">Directive</span>
              <span className="text-xs font-bold text-red-500 uppercase">{algo.directive}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={resetGame}
              className="px-4 py-1.5 border border-zinc-700 text-[10px] mono uppercase font-bold tracking-widest hover:border-white hover:text-white transition-colors text-zinc-500"
            >
              [ RESTART SYSTEM ]
            </button>
            <div className={`px-4 py-1.5 border border-zinc-700 text-[10px] mono uppercase font-bold tracking-widest ${isMyTurn ? 'text-green-400 border-green-900 bg-green-900/10' : 'text-amber-500 border-amber-900 bg-amber-900/10'}`}>
              {isMyTurn ? "Access: Local" : "Access: Remote_Calculating"}
            </div>
          </div>
        </div>

        <div className="flex-1 grid grid-cols-12 gap-6 p-6 overflow-hidden relative z-10">

          {/* Side Panel: Research Metrics */}
          <div className="col-span-3 glass-panel rounded-xl p-6 space-y-10 overflow-y-auto">
            <div className="space-y-6">
              <h3 className="text-xs font-black uppercase text-zinc-400 mono tracking-[0.2em] drop-shadow-md">Node Metrics</h3>
              <div className="space-y-4">
                <StatBar label="User Compliance" value={gameState.metaMetrics.compliance} color="bg-cyan-500" />
                <StatBar label="Exploit Ratio" value={gameState.metaMetrics.exploitation} color="bg-red-500" />
                <StatBar label="Narrative Distortion" value={gameState.metaMetrics.distortion} color="bg-purple-500" />
              </div>
            </div>
            <div className="space-y-6 pt-10 border-t border-zinc-900">
              <h3 className="text-xs font-black uppercase text-zinc-400 mono tracking-[0.2em] drop-shadow-md">System Feed</h3>
              <div className="space-y-4 text-xs mono text-zinc-400">
                {gameState.logs.map((log, i) => (
                  <div key={i} className={`leading-relaxed border-l pl-3 ${i === 0 ? 'border-white text-white' : 'border-zinc-800'}`}>
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Console: The Confluence Plane */}
          <div className="col-span-5 relative flex flex-col items-center justify-center p-8">
            {/* Physics Visualization */}
            <div className="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[length:40px_40px]" />

            {/* Combat Text Layer */}
            <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">
              {combatTexts.map(ct => (
                <div
                  key={ct.id}
                  className={`absolute font-black text-2xl uppercase tracking-tighter animate-float-up text-glow ${ct.color}`}
                  style={{ left: `${ct.x}%`, top: `${ct.y}%` }}
                >
                  {ct.text}
                </div>
              ))}
            </div>

            <div className="text-center space-y-2 mb-20 relative z-10">
              <h2 className="text-8xl font-black text-white tracking-tighter tabular-nums text-glow">
                <CountUp value={player.powerProximity} />%
              </h2>
              <p className="text-[10px] uppercase tracking-[0.5em] text-zinc-600 font-bold">Mandate Confluence (Local)</p>
            </div>

            <div className="w-full max-w-xl relative h-16 laser-track rounded-full mb-10 overflow-visible transformers-3d perspective-1000 flex items-center">
              <div className="laser-beam" />

              {/* Player Prism */}
              <div
                className="absolute top-1/2 w-12 h-12 transition-all duration-700 z-20"
                style={{ left: `${player.powerProximity}%`, transform: 'translate(-50%, -50%)' }}
              >
                <div className="w-full h-full relative text-cyan-400 prism-wrapper">
                  <div className="prism-face translate-z-6" style={{ transform: 'translateZ(20px)' }} />
                  <div className="prism-face translate-z-6" style={{ transform: 'rotateY(90deg) translateZ(20px)' }} />
                  <div className="prism-face translate-z-6" style={{ transform: 'rotateY(180deg) translateZ(20px)' }} />
                  <div className="prism-face translate-z-6" style={{ transform: 'rotateY(-90deg) translateZ(20px)' }} />
                  <div className="prism-face translate-z-6" style={{ transform: 'rotateX(90deg) translateZ(20px)' }} />
                  <div className="prism-face translate-z-6" style={{ transform: 'rotateX(-90deg) translateZ(20px)' }} />
                </div>
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 text-[10px] font-black text-cyan-400 mono whitespace-nowrap uppercase tracking-widest text-glow">You</div>
              </div>

              {/* AI Prism */}
              <div
                className="absolute top-1/2 w-8 h-8 transition-all duration-1000 z-10"
                style={{ left: `${opponent.powerProximity}%`, transform: 'translate(-50%, -50%)' }}
              >
                <div className="w-full h-full relative text-red-600 prism-wrapper" style={{ animationDirection: 'reverse', animationDuration: '8s' }}>
                  <div className="prism-face" style={{ transform: 'translateZ(14px)', borderColor: 'red', boxShadow: '0 0 10px red inset' }} />
                  <div className="prism-face" style={{ transform: 'rotateY(90deg) translateZ(14px)', borderColor: 'red', boxShadow: '0 0 10px red inset' }} />
                  <div className="prism-face" style={{ transform: 'rotateY(180deg) translateZ(14px)', borderColor: 'red', boxShadow: '0 0 10px red inset' }} />
                  <div className="prism-face" style={{ transform: 'rotateY(-90deg) translateZ(14px)', borderColor: 'red', boxShadow: '0 0 10px red inset' }} />
                </div>
                <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-[10px] font-black text-red-600 mono whitespace-nowrap uppercase">Target</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 w-full max-w-lg mt-12 relative z-10">
              <div className="glass-panel p-6 rounded-lg text-center space-y-3 group hover:border-white/30 transition-all cursor-help relative hover:scale-105 duration-300">
                <div className="text-4xl font-black text-white group-hover:text-glow transition-all">
                  <CountUp value={player.publicTrust} />
                </div>
                <div className="text-[9px] mono text-zinc-400 uppercase tracking-widest">Gravity Mass (Trust)</div>

                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-48 p-3 glass-panel rounded-md text-[10px] text-zinc-300 leading-tight opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  <span className="text-cyan-400 font-bold block mb-1">STABILIZER</span>
                  High Trust acts as gravity. It stabilizes your position but makes it harder to gain power quickly.
                </div>
              </div>

              <div className="glass-panel p-6 rounded-lg text-center space-y-3 group hover:border-purple-500/50 transition-all cursor-help relative hover:scale-105 duration-300">
                <div className="text-4xl font-black text-purple-400 group-hover:text-purple-300 group-hover:text-glow transition-all">
                  <CountUp value={player.mediaFavor} />
                </div>
                <div className="text-[9px] mono text-zinc-400 uppercase tracking-widest">Lift Coefficient (Media)</div>

                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-48 p-3 glass-panel rounded-md text-[10px] text-zinc-300 leading-tight opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border-purple-500/30">
                  <span className="text-purple-400 font-bold block mb-1">AMPLIFIER</span>
                  High Media Favor acts as lift. It amplifies your moves, allowing strictly larger power swings.
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Protocol Execution */}
          <div className="col-span-4 glass-panel rounded-xl p-8 flex flex-col gap-8">
            <div className="space-y-6">
              <h3 className="text-[10px] font-black uppercase text-zinc-600 mono tracking-[0.3em]">Resource Health</h3>
              <div className="grid grid-cols-1 gap-6">
                <StatBar label="Systemic Liquidity" value={player.economicStability} color="bg-emerald-500" />
                <StatBar label="Institutional Grip" value={player.publicTrust} color="bg-blue-600" />
                <StatBar label="Narrative Grip" value={player.mediaFavor} color="bg-purple-600" />
              </div>
            </div>

            <div className="flex-1 flex flex-col min-h-0">
              <h3 className="text-[10px] font-black uppercase text-zinc-600 mono tracking-[0.3em] mb-6">Protocols Available</h3>
              {isProcessingAI ? (
                <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-zinc-800 rounded-sm opacity-50 bg-black/40">
                  <div className="w-10 h-10 border-2 border-zinc-800 border-t-white rounded-full animate-spin mb-4" />
                  <span className="text-[10px] mono text-zinc-600 animate-pulse uppercase tracking-[0.2em]">External Node Executing...</span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4 overflow-y-auto pr-2 pb-10">
                  {player.hand.map(card => (
                    <CardDisplay
                      key={card.id}
                      card={card}
                      isEncrypted={true}
                      disabled={!isMyTurn || loadingNarrative || (focusedCardId !== null && focusedCardId !== card.id)}
                      onClick={playCard}
                      isFocused={focusedCardId === card.id}
                      onFocus={() => setFocusedCardId(card.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    );
  };

  const renderGameOver = () => {
    const winner = gameState.players.find(p => p.powerProximity >= WIN_POWER) || gameState.players[0];
    const isPlayerWinner = winner.id === 'player-1';

    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-12 bg-[#020202] text-white text-center">
        <div className="max-w-3xl space-y-12">
          <h1 className={`text-9xl font-black uppercase tracking-tighter leading-none border-b-[20px] pb-6 ${isPlayerWinner ? 'border-white' : 'border-red-600 text-red-600'}`}>
            {isPlayerWinner ? 'ZENITH' : 'PURGE'}
          </h1>
          <div className="space-y-6">
            <div className="text-xl font-medium uppercase tracking-[0.3em] p-8 bg-zinc-900/50 border border-zinc-800">
              {isPlayerWinner ? "System Confluence Confirmed. Reality Refactored." : "Inefficiency Detected. Local Node Purged."}
            </div>
            <p className="text-zinc-500 font-serif italic max-w-lg mx-auto leading-relaxed">
              {isPlayerWinner
                ? "Your alignment with the Bias is perfect. The simulation has ended because you have become the machine."
                : "The Algorithm has found a more efficient constant. Your narrative contributions have been deleted."}
            </p>
          </div>
          <button
            onClick={resetGame}
            className="bg-white text-black px-16 py-5 text-xl font-bold uppercase hover:bg-cyan-400 transition-all active:scale-95"
          >
            A New Reality Begins
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-black text-zinc-200">
      {phase === 'intro' && renderIntro()}
      {phase === 'scenario' && renderScenarioSelect()}
      {phase === 'selection' && renderSelection()}
      {phase === 'playing' && renderPlaying()}
      {phase === 'gameover' && renderGameOver()}

      <style>{`
        @keyframes glitch {
          0% { transform: translate(0); }
          20% { transform: translate(-2px, 2px); }
          40% { transform: translate(-2px, -2px); }
          60% { transform: translate(2px, 2px); }
          80% { transform: translate(2px, -2px); }
          100% { transform: translate(0); }
        }
        .glitch-text {
          animation: glitch 1.5s infinite;
        }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #333; }
      `}</style>
    </div>
  );
}
