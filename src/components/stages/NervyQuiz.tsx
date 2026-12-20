import React, { useState, useRef, useEffect } from 'react';
import { NERVY_TRACKS } from '../../data/gameData';
import { Music, Play, Square, HelpCircle, Send } from 'lucide-react';

interface Props {
  onComplete: () => void;
}

export const NervyQuiz: React.FC<Props> = ({ onComplete }) => {
  const [trackIdx, setTrackIdx] = useState(0);
  const [guess, setGuess] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Підказки для поточного треку
  const [showYearHint, setShowYearHint] = useState(false);
  const [showLettersHint, setShowLettersHint] = useState(false);
  const [extraTimeHint, setExtraTimeHint] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const currentTrack = NERVY_TRACKS[trackIdx];
  const playDurationMs = extraTimeHint ? 15000 : 10000;

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsPlaying(false);
  };

  useEffect(() => {
    return () => stopAudio();
  }, [trackIdx]);

  const playSnippet = () => {
    stopAudio();
    const audio = new Audio(currentTrack.audioSrc);
    audioRef.current = audio;
    audio.play().catch(() => {
      setErrorMsg('Не вдалося відтворити аудіо. Перевір, чи додані mp3 у public/audio/');
    });
    setIsPlaying(true);

    timeoutRef.current = window.setTimeout(() => {
      stopAudio();
    }, playDurationMs);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = guess.trim().toLowerCase().replace(/[^\wа-яіїєґ\s*]/gi, '');

    if (currentTrack.acceptedAnswers.includes(normalized)) {
      stopAudio();
      setGuess('');
      setErrorMsg('');
      setShowYearHint(false);
      setShowLettersHint(false);
      setExtraTimeHint(false);

      if (trackIdx + 1 >= NERVY_TRACKS.length) {
        onComplete();
      } else {
        setTrackIdx((prev) => prev + 1);
      }
    } else {
      setErrorMsg('Не та назва! Спробуй ще раз або відкрий підказку.');
    }
  };

  return (
    <div className="pixel-box p-6 space-y-6">
      <div className="flex items-center justify-between border-b-2 border-slate-700 pb-4">
        <div className="flex items-center gap-2 text-purple-400 font-bold text-xl">
          <Music className="w-6 h-6" />
          <span>Етап 3: Вгадай трек «Нерви» ({trackIdx + 1}/{NERVY_TRACKS.length})</span>
        </div>
        <span className="text-sm text-slate-400">Ліміт: {playDurationMs / 1000} сек</span>
      </div>

      {/* Плеєр */}
      <div className="bg-slate-900 border-2 border-purple-500/40 p-6 flex flex-col items-center gap-4">
        <button
          type="button"
          onClick={isPlaying ? stopAudio : playSnippet}
          className={`pixel-btn px-8 py-4 font-bold text-lg flex items-center gap-3 cursor-pointer ${
            isPlaying ? 'bg-red-600 text-white' : 'bg-purple-600 hover:bg-purple-500 text-white'
          }`}
        >
          {isPlaying ? (
            <>
              <Square className="w-5 h-5 fill-current" />
              <span>Зупинити фрагмент</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5 fill-current" />
              <span>Слухати уривок ({playDurationMs / 1000}с)</span>
            </>
          )}
        </button>

        {/* Панель підказок */}
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={showYearHint}
            onClick={() => setShowYearHint(true)}
            className="pixel-btn px-3 py-1.5 text-sm bg-slate-800 hover:bg-slate-700 disabled:opacity-50 flex items-center gap-1 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-amber-400" />
            <span>Підказка: Альбом/Рік</span>
          </button>

          <button
            type="button"
            disabled={showLettersHint}
            onClick={() => setShowLettersHint(true)}
            className="pixel-btn px-3 py-1.5 text-sm bg-slate-800 hover:bg-slate-700 disabled:opacity-50 flex items-center gap-1 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-amber-400" />
            <span>Підказка: Літери</span>
          </button>

          <button
            type="button"
            disabled={extraTimeHint}
            onClick={() => setExtraTimeHint(true)}
            className="pixel-btn px-3 py-1.5 text-sm bg-slate-800 hover:bg-slate-700 disabled:opacity-50 flex items-center gap-1 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-emerald-400" />
            <span>+5 секунд треку</span>
          </button>
        </div>

        {(showYearHint || showLettersHint) && (
          <div className="w-full bg-slate-800/80 p-3 border border-amber-500/40 text-sm text-amber-200 space-y-1 text-center">
            {showYearHint && <div>💿 {currentTrack.hints.year}</div>}
            {showLettersHint && <div>🔤 Маска назви: <span className="font-mono font-bold">{currentTrack.hints.firstLetters}</span></div>}
          </div>
        )}
      </div>

      {/* Форма відповіді */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          placeholder="Введи назву пісні..."
          className="flex-1 bg-slate-900 border-2 border-slate-600 focus:border-purple-400 outline-none px-4 py-3 text-lg text-white"
        />
        <button
          type="submit"
          className="pixel-btn px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-2 cursor-pointer"
        >
          <span>Перевірити</span>
          <Send className="w-4 h-4" />
        </button>
      </form>

      {errorMsg && <p className="text-red-400 text-center font-semibold">{errorMsg}</p>}
    </div>
  );
};