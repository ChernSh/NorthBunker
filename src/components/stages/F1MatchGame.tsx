import React, { useState } from 'react';
import { F1_FACTS, F1_PILOTS } from '../../data/gameData';
import { Flag, Heart, RotateCcw, CheckCircle2 } from 'lucide-react';
import { sounds } from '../../utils/soundEffects';

interface Props {
  onComplete: () => void;
}

export const F1MatchGame: React.FC<Props> = ({ onComplete }) => {
  const [factIndex, setFactIndex] = useState(0);
  const [usedPilots, setUsedPilots] = useState<string[]>([]);
  const [lives, setLives] = useState(3);
  const [wrongPilotId, setWrongPilotId] = useState<string | null>(null);

  const currentFact = F1_FACTS[factIndex];

  const handleSelectPilot = (pilotId: string) => {
    if (usedPilots.includes(pilotId)) return;

    if (pilotId === currentFact.pilotId) {
      sounds.playSuccess();
      const nextUsed = [...usedPilots, pilotId];
      setUsedPilots(nextUsed);
      setWrongPilotId(null);

      if (factIndex + 1 >= F1_FACTS.length) {
        onComplete();
      } else {
        setFactIndex((prev) => prev + 1);
      }
    } else {
      sounds.playError();
      setWrongPilotId(pilotId);
      setLives((prev) => prev - 1);
    }
  };

  const resetGame = () => {
    sounds.playClick();
    setFactIndex(0);
    setUsedPilots([]);
    setLives(3);
    setWrongPilotId(null);
  };

  if (lives <= 0) {
    return (
      <div className="pixel-box p-6 text-center space-y-5">
        <h3 className="text-2xl font-bold text-red-500">DNF! Болід вилетів у гравій</h3>
        <p className="text-slate-300 text-lg">
          Закінчилися спроби. Пам'ятай: кожного пілота можна обрати лише під один факт!
        </p>
        <button
          onClick={resetGame}
          className="pixel-btn px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-5 h-5" />
          <span>Рестарт гонки</span>
        </button>
      </div>
    );
  }

  return (
    <div className="pixel-box p-6 space-y-6">
      <div className="flex items-center justify-between border-b-2 border-slate-700 pb-4">
        <div className="flex items-center gap-2 text-red-400 font-bold text-xl">
          <Flag className="w-6 h-6" />
          <span>Етап 2: F1 Guess the Driver ({factIndex + 1}/{F1_FACTS.length})</span>
        </div>
        <div className="flex items-center gap-1">
          {Array.from({ length: 3 }).map((_, i) => (
            <Heart
              key={i}
              className={`w-6 h-6 ${i < lives ? 'text-red-500 fill-red-500' : 'text-slate-700'}`}
            />
          ))}
        </div>
      </div>

      {/* Картка з фактом */}
      <div className="bg-slate-900 border-2 border-red-500/50 p-5 text-center space-y-2">
        <span className="text-xs uppercase tracking-widest text-slate-400">
          Кому належить цей факт? (1 пілот = 1 факт)
        </span>
        <p className="text-xl text-white font-semibold leading-snug">
          «{currentFact.text}»
        </p>
      </div>

      {/* Сітка пілотів */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {F1_PILOTS.map((pilot) => {
          const isUsed = usedPilots.includes(pilot.id);
          const isWrong = wrongPilotId === pilot.id;

          return (
            <button
              key={pilot.id}
              disabled={isUsed}
              onClick={() => handleSelectPilot(pilot.id)}
              className={`pixel-btn p-3 text-left flex flex-col justify-between transition-all cursor-pointer ${
                isUsed
                  ? 'bg-slate-900/60 opacity-40 cursor-not-allowed border-slate-800'
                  : isWrong
                  ? 'bg-red-900/70 border-red-500 animate-shake'
                  : 'bg-slate-800 hover:bg-slate-700'
              }`}
            >
              <div className="flex items-center justify-between w-full mb-2">
                <span
                  className="px-2 py-0.5 text-xs font-bold text-white"
                  style={{ backgroundColor: pilot.teamColor }}
                >
                  #{pilot.number}
                </span>
                {isUsed && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
              <span className="font-bold text-base text-slate-100 leading-tight">
                {pilot.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};