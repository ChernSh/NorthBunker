import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { ThreeVaultScene } from '../ThreeVaultScene';
import { sounds } from '../../utils/soundEffects';
import { Lock, Unlock, Sparkles, Gift, Play, X, Upload, Film } from 'lucide-react';

const ALLOWED_PERMUTATIONS = new Set([
  '573',
  '537',
  '375',
  '357',
  '753',
  '735',
]);

// Підстав шлях до відео в public/, коли перекинеш його на комп (наприклад '/greeting.mp4')
const DEFAULT_VIDEO_SRC = '/greeting.mp4';

export const SafeVault: React.FC = () => {
  const [code, setCode] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState(false);

  const [giftDropped, setGiftDropped] = useState(false);
  const [giftOpened, setGiftOpened] = useState(false);
  const [playerOpen, setPlayerOpen] = useState(false);

  const [videoSrc, setVideoSrc] = useState<string>(DEFAULT_VIDEO_SRC);
  const [videoName, setVideoName] = useState<string>(DEFAULT_VIDEO_SRC);
  const objectUrlRef = useRef<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!unlocked) return;
    const timer = setTimeout(() => {
      setGiftDropped(true);
    }, 250);
    return () => clearTimeout(timer);
  }, [unlocked]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.replace(/\D/g, '').trim();

    if (ALLOWED_PERMUTATIONS.has(cleaned)) {
      setUnlocked(true);
      setError(false);
      sounds.playClick();
      confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 } });
    } else {
      setError(true);
    }
  };

  const handleGiftClick = () => {
    sounds.playClick();
    setGiftOpened(true);
    setTimeout(() => {
      setPlayerOpen(true);
    }, 320);
  };

  const handleLocalVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setVideoSrc(url);
    setVideoName(file.name);
    setPlayerOpen(true);
  };

  if (unlocked) {
    return (
      <div className="pixel-box p-6 sm:p-8 text-center space-y-6 border-emerald-500">
        <ThreeVaultScene unlocked accentHex="#10b981" />

        <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500/20 border-2 border-emerald-400 text-emerald-300 mx-auto">
          <Unlock className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="px-3 py-1 bg-amber-500 text-slate-950 font-bold text-sm uppercase">
            Місію виконано на 100%
          </span>
          <h2 className="text-3xl font-bold text-white flex items-center justify-center gap-2">
            <Sparkles className="w-7 h-7 text-amber-300" />
            <span>З Різдвом!</span>
            <Sparkles className="w-7 h-7 text-amber-300" />
          </h2>
        </div>

        <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-lg mx-auto">
          Код вірний! Тепер вводь цю ж комбінацію на реальному сейфі з посилки та забирай свій головний подарунок. ЛИШЕ ПІСЛЯ ЦЬОГО дивися відео! Цьом.
        </p>

        <div className="pt-2 flex flex-col items-center space-y-3">
          <button
            type="button"
            onClick={handleGiftClick}
            className={`group relative w-52 sm:w-60 select-none cursor-pointer transition-all duration-700 ease-out ${
              giftDropped
                ? 'translate-y-0 opacity-100'
                : '-translate-y-24 opacity-0 pointer-events-none'
            }`}
            aria-label="Відкрити подарунок і відеопривітання"
          >
            <div
              className={`relative z-10 mx-auto w-full h-11 bg-rose-600 border-2 border-rose-300 shadow-lg flex items-center justify-center transition-transform duration-500 ${
                giftOpened ? '-translate-y-8 -rotate-12 opacity-80' : 'group-hover:-translate-y-1'
              }`}
            >
              <div className="w-8 h-full bg-amber-300/90 border-x border-amber-100" />
              <div className="absolute -top-5 flex items-center justify-center">
                <div className="w-9 h-6 rounded-full border-4 border-red-500 -rotate-12 -mr-1 bg-red-600/30" />
                <div className="w-4 h-4 rounded-full bg-red-500 z-10" />
                <div className="w-9 h-6 rounded-full border-4 border-red-500 rotate-12 -ml-1 bg-red-600/30" />
              </div>
            </div>

            <div className="relative h-28 bg-slate-900 border-2 border-amber-400 flex flex-col items-center justify-center gap-1.5 overflow-hidden">
              <div className="absolute inset-y-0 w-8 bg-amber-400/20 pointer-events-none" />
              <Gift className="w-8 h-8 text-amber-300 relative z-10" />
              <span className="relative z-10 text-xs sm:text-sm font-bold text-amber-200 px-3">
                {giftOpened ? 'Відкрити плеєр ще раз' : 'Натисни, щоб розпакувати'}
              </span>
            </div>
          </button>

          <label className="inline-flex items-center gap-2 text-xs font-mono text-cyan-300 hover:text-cyan-200 cursor-pointer border border-cyan-500/40 bg-slate-950/80 px-3 py-1.5">
            <Upload className="w-3.5 h-3.5" />
            <span>{videoName ? `Відео: ${videoName}` : 'Обрати локальне відео (тимчасово)'}</span>
            <input
              type="file"
              accept="video/*"
              onChange={handleLocalVideoUpload}
              className="hidden"
            />
          </label>
        </div>

        {playerOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="pixel-box w-full max-w-2xl bg-slate-900 border-2 border-amber-400 p-4 sm:p-6 space-y-4 text-left">
              <div className="flex items-center justify-between border-b border-slate-700 pb-3">
                <div className="flex items-center gap-2 text-amber-300 font-bold font-mono text-sm sm:text-base">
                  <Film className="w-5 h-5" />
                  <span>СЕКРЕТНЕ ВІДЕОПОВІДОМЛЕННЯ</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    videoRef.current?.pause();
                    setPlayerOpen(false);
                  }}
                  className="p-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 cursor-pointer"
                  aria-label="Закрити плеєр"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {videoSrc ? (
                <video
                  ref={videoRef}
                  src={videoSrc}
                  controls
                  autoPlay
                  playsInline
                  className="w-full max-h-[65vh] bg-black border border-slate-700"
                />
              ) : (
                <div className="bg-slate-950 border border-dashed border-amber-400/60 p-8 text-center space-y-4">
                  <Play className="w-10 h-10 text-amber-300 mx-auto" />
                  <p className="text-slate-200 text-sm sm:text-base font-mono">
                    Шлях до відео ще не вказано. Можеш обрати файл прямо зараз або прописати його в{' '}
                    <span className="text-cyan-300">DEFAULT_VIDEO_SRC</span>.
                  </p>
                  <label className="pixel-btn inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Завантажити відеофайл</span>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleLocalVideoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="pixel-box p-6 sm:p-8 text-center space-y-6">
      <ThreeVaultScene unlocked={false} accentHex="#f59e0b" />

      <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-800 border-2 border-amber-400 text-amber-300 mx-auto">
        <Lock className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-amber-300">Сейф знайдено!</h2>
        <p className="text-slate-300">
          Стіну підірвано, а всі частини пазла вже у тебе. Збери картину, переверни її та введи 3-значний секретний код зі звороту:
        </p>
        <p className="text-xs text-cyan-300/80 font-mono">
          Коли введеш код у сейф, потягни ручку вліво. Не чіпай до введення!
        </p>
      </div>

      <form onSubmit={handleUnlock} className="max-w-xs mx-auto space-y-4">
        <input
          type="text"
          inputMode="numeric"
          maxLength={3}
          value={code}
          onChange={(e) => {
            setCode(e.target.value.replace(/\D/g, '').slice(0, 3));
            setError(false);
          }}
          placeholder="3 цифри..."
          className={`w-full text-center tracking-[0.4em] font-mono text-2xl py-3 bg-slate-950 border-2 outline-none ${
            error
              ? 'border-red-500 text-red-400 animate-shake'
              : 'border-amber-400 text-emerald-400'
          }`}
        />

        {error && (
          <p className="text-red-400 text-sm">
            Невірний код! Перевір три ключові цифри (3, 5, 7) або порядок деталей пазла.
          </p>
        )}

        <button
          type="submit"
          className="pixel-btn w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-lg cursor-pointer"
        >
          Відкрити сейф
        </button>
      </form>
    </div>
  );
};