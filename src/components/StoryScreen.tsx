import React from 'react';
import { STAGE_STORY } from '../data/gameData';
import { Terminal, Shield, Play } from 'lucide-react';
import { sounds } from '../utils/soundEffects';

interface StoryScreenProps {
  stage: number;
  onStartGame: () => void;
}

export const StoryScreen: React.FC<StoryScreenProps> = ({ stage, onStartGame }) => {
  const story = STAGE_STORY[stage];
  if (!story) return null;

  return (
    <div className="pixel-box p-6 sm:p-8 max-w-2xl w-full mx-auto space-y-6 bg-slate-900/95 border-emerald-500/50">
      <div className="flex items-center justify-between border-b-2 border-slate-700 pb-4">
        <div className="flex items-center gap-2 text-emerald-400 font-bold text-lg">
          <Terminal className="w-6 h-6 animate-pulse" />
          <span>ЗХІДНИЙ ТЕРМІНАЛ // СЕКТОР {stage}</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-amber-400 bg-amber-500/10 px-2.5 py-1 border border-amber-500/30">
          <Shield className="w-3.5 h-3.5" />
          <span>Рівень захисту: {6 - stage}/5</span>
        </div>
      </div>

      <div className="space-y-3 text-left">
        <h2 className="text-xl sm:text-2xl font-bold text-white">
          {story.sector}
        </h2>
        <div className="bg-slate-950 border-2 border-slate-800 p-5 text-slate-200 text-base leading-relaxed space-y-3 font-mono">
          <p className="text-emerald-400 font-bold">&gt; Встановлено захищене з'єднання зі Штабом...</p>
          <p>{story.briefing}</p>
          <p className="text-amber-300">&gt; Очікування підтвердження оператора для активації протоколу.</p>
        </div>
      </div>

      <button
        onClick={() => {
          sounds.playClick();
          onStartGame();
        }}
        className="pixel-btn w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-lg flex items-center justify-center gap-2 cursor-pointer"
      >
        <Play className="w-5 h-5 fill-current" />
        <span>Розпочати злам системи</span>
      </button>
    </div>
  );
};