import React, { useState } from 'react';
import { Snowfall } from './components/Snowfall';
import { RewardModal } from './components/RewardModal';
import { FullscreenCinematic } from './components/FullscreenCinematic';
import { StoryScreen } from './components/StoryScreen';
import { BunkerVisual } from './components/BunkerVisual';
import { MinecraftQuiz } from './components/stages/MinecraftQuiz';
import { F1MatchGame } from './components/stages/F1MatchGame';
import { NervyQuiz } from './components/stages/NervyQuiz';
import { WinterMines } from './components/stages/WinterMines';
import { ChemLab } from './components/stages/ChemLab';
import { SafeVault } from './components/stages/SafeVault';
import { STAGE_REWARDS } from './data/gameData';
import { sounds } from './utils/soundEffects';
import { TreePine, Play, Lock, Volume2, VolumeX } from 'lucide-react';

type GamePhase = 'intro' | 'story' | 'game' | 'cinematic' | 'reward' | 'vault';

export function App() {
  const [stage, setStage] = useState<number>(1);
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [muted, setMuted] = useState(false);

  const toggleMute = () => {
    const nextMuted = !muted;
    sounds.isMuted = nextMuted;
    setMuted(nextMuted);
  };

  const handleStageComplete = () => {
    setPhase('reward');
  };

  const handleCloseReward = () => {
    if (stage >= 5) {
      setStage(6);
      setPhase('vault');
    } else {
      setPhase('cinematic');
    }
  };

  const handleCinematicFinish = () => {
    setStage((prev) => Math.min(prev + 1, 5));
    setPhase('story');
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-start p-4 py-10">
      <Snowfall />

      <div className="relative z-10 w-full max-w-2xl space-y-5 my-auto">
        {phase !== 'intro' && (
          <header className="pixel-box px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm sm:text-base">
              <TreePine className="w-5 h-5 shrink-0" />
              <span>ПІВНІЧНИЙ БУНКЕР</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <div
                    key={s}
                    className={`w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center text-xs font-bold border-2 ${
                      stage > s
                        ? 'bg-emerald-600 border-emerald-400 text-white'
                        : stage === s
                        ? 'bg-amber-500 border-amber-300 text-slate-950'
                        : 'bg-slate-800 border-slate-700 text-slate-500'
                    }`}
                  >
                    {s}
                  </div>
                ))}
                <div
                  className={`w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center border-2 ${
                    stage === 6
                      ? 'bg-amber-500 border-amber-300 text-slate-950'
                      : 'bg-slate-800 border-slate-700 text-slate-500'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                </div>
              </div>

              <button
                type="button"
                onClick={toggleMute}
                title={muted ? 'Увімкнути звук' : 'Вимкнути звук'}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 cursor-pointer"
              >
                {muted ? (
                  <VolumeX className="w-4 h-4 text-red-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                )}
              </button>
            </div>
          </header>
        )}

        {phase === 'intro' && (
          <div className="pixel-box p-6 sm:p-8 text-center space-y-6 bg-slate-900/95">
            <div className="space-y-2">
              <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">
                Вхідний сигнал від Штабу // Різдвяний протокол
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white">
                Операція: Північний Бункер
              </h1>
            </div>

            <div className="bg-slate-950 border-2 border-slate-800 p-4 sm:p-5 text-left text-sm sm:text-base text-slate-200 space-y-3 leading-relaxed">
              <p>
                Агенте, ми перехопили секретний різдвяний спецвантаж на твоє ім&apos;я (та сама коробка з комірками та сейфом поруч).
              </p>
              <p>
                Але головний сейф закритий у крижаному бункері за{' '}
                <span className="text-amber-300 font-bold">п&apos;ятьма рубежами захисту</span>. Зламуй системи одну за одною та забирай трофей!
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setStage(1);
                setPhase('story');
              }}
              className="pixel-btn px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-lg sm:text-xl inline-flex items-center gap-3 cursor-pointer"
            >
              <Play className="w-6 h-6 fill-current" />
              <span>Прийняти місію</span>
            </button>
          </div>
        )}

        {phase === 'story' && stage <= 5 && (
          <StoryScreen stage={stage} onStartGame={() => setPhase('game')} />
        )}

        {phase === 'game' && stage <= 5 && <BunkerVisual stage={stage} />}

        {phase === 'game' && stage === 1 && <MinecraftQuiz onComplete={handleStageComplete} />}
        {phase === 'game' && stage === 2 && <F1MatchGame onComplete={handleStageComplete} />}
        {phase === 'game' && stage === 3 && <NervyQuiz onComplete={handleStageComplete} />}
        {phase === 'game' && stage === 4 && <WinterMines onComplete={handleStageComplete} />}
        {phase === 'game' && stage === 5 && <ChemLab onComplete={handleStageComplete} />}

        {phase === 'vault' && <SafeVault />}
      </div>

      {phase === 'cinematic' && (
        <FullscreenCinematic barrierNumber={stage} onFinish={handleCinematicFinish} />
      )}

      {phase === 'reward' && STAGE_REWARDS[stage] && (
        <RewardModal
          boxNumber={STAGE_REWARDS[stage].boxNumber}
          title={STAGE_REWARDS[stage].title}
          message={STAGE_REWARDS[stage].message}
          onNext={handleCloseReward}
        />
      )}
    </div>
  );
}

export default App;