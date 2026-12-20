import React, { useState, useEffect } from 'react';
import { MINECRAFT_QUESTIONS } from '../../data/gameData';
import { Timer, Pickaxe, RotateCcw, Play } from 'lucide-react';
import { sounds } from '../../utils/soundEffects';

interface Props {
  onComplete: () => void;
}

export const MinecraftQuiz: React.FC<Props> = ({ onComplete }) => {
  const [started, setStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [failed, setFailed] = useState(false);

  const currentQ = MINECRAFT_QUESTIONS[currentIdx];

  useEffect(() => {
    if (!started || failed) return;
    if (timeLeft <= 0) {
      sounds.playError();
      setFailed(true);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => Number((prev - 0.1).toFixed(1)));
    }, 100);

    return () => clearInterval(timer);
  }, [started, timeLeft, failed]);

  const handleAnswer = (index: number) => {
    if (index === currentQ.correctIndex) {
      sounds.playSuccess();
      if (currentIdx + 1 >= MINECRAFT_QUESTIONS.length) {
        onComplete();
      } else {
        setCurrentIdx((prev) => prev + 1);
        setTimeLeft(10);
      }
    } else {
      sounds.playError();
      setFailed(true);
    }
  };

  const resetQuiz = () => {
    sounds.playClick();
    setCurrentIdx(0);
    setTimeLeft(10);
    setFailed(false);
  };

  if (!started) {
    return (
      <div className="pixel-box p-6 text-center space-y-5">
        <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-500/20 border-2 border-emerald-400 text-emerald-300 mx-auto">
          <Pickaxe className="w-7 h-7" />
        </div>
        <h3 className="text-xl font-bold text-white">Система захисту шлюзу №1 готова до перевірки</h3>
        <p className="text-slate-300 text-sm sm:text-base">
          На кожне з {MINECRAFT_QUESTIONS.length} питань у тебе буде рівно <span className="text-amber-300 font-bold">10 секунд</span>. Помилка або вихід за час перезапускають перевірку.
        </p>
        <button
          onClick={() => {
            sounds.playClick();
            setStarted(true);
          }}
          className="pixel-btn px-7 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>Почати злам шлюзу</span>
        </button>
      </div>
    );
  }

  if (failed) {
    return (
      <div className="pixel-box p-6 text-center space-y-5">
        <h3 className="text-2xl font-bold text-red-400">Кріпер підірвав твій прогрес!</h3>
        <p className="text-slate-300 text-base">
          У бліці треба відповісти на всі {MINECRAFT_QUESTIONS.length} питань без помилок і вкластися в таймер.
        </p>
        <button
          onClick={resetQuiz}
          className="pixel-btn px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-5 h-5" />
          <span>Спробувати знову</span>
        </button>
      </div>
    );
  }

  return (
    <div className="pixel-box p-6 space-y-6">
      <div className="flex items-center justify-between border-b-2 border-slate-700 pb-4">
        <div className="flex items-center gap-2 text-emerald-400 font-bold text-lg sm:text-xl">
          <Pickaxe className="w-6 h-6" />
          <span>Етап 1: Minecraft Бліц ({currentIdx + 1}/{MINECRAFT_QUESTIONS.length})</span>
        </div>
        <div className={`flex items-center gap-1.5 font-bold text-xl ${timeLeft <= 3 ? 'text-red-400 animate-pulse' : 'text-amber-300'}`}>
          <Timer className="w-5 h-5" />
          <span>{timeLeft.toFixed(1)}с</span>
        </div>
      </div>

      <div className="w-full h-3 bg-slate-900 border border-slate-700">
        <div
          className={`h-full transition-all duration-100 ${timeLeft <= 3 ? 'bg-red-500' : 'bg-emerald-500'}`}
          style={{ width: `${(timeLeft / 10) * 100}%` }}
        />
      </div>

      <p className="text-lg sm:text-xl text-white font-semibold min-h-[64px]">
        {currentQ.question}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {currentQ.options.map((opt, idx) => (
          <button
            key={idx}
            onClick={() => handleAnswer(idx)}
            className="pixel-btn p-4 bg-slate-700 hover:bg-slate-600 text-left text-base sm:text-lg text-slate-100 cursor-pointer"
          >
            <span className="text-emerald-400 font-bold mr-2">[{idx + 1}]</span>
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
};