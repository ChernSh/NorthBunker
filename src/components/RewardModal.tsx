import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Gift, ArrowRight } from 'lucide-react';
import { sounds } from '../utils/soundEffects';

interface RewardModalProps {
  boxNumber: number;
  title: string;
  message: string;
  onNext: () => void;
}

export const RewardModal: React.FC<RewardModalProps> = ({
  boxNumber,
  title,
  message,
  onNext,
}) => {
  useEffect(() => {
    sounds.playFanfare();
    confetti({
      particleCount: 65,
      spread: 60,
      origin: { y: 0.6 },
    });
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
      <div className="pixel-box max-w-md w-full p-6 text-center space-y-5">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-500/20 border-2 border-amber-400 text-amber-300 mx-auto">
          <Gift className="w-9 h-9" />
        </div>

        <div className="space-y-2">
          <span className="inline-block px-3 py-1 bg-emerald-600 text-white text-sm tracking-wider uppercase">
            Досягнення розблоковано!
          </span>
          <h2 className="text-2xl font-bold text-amber-300">{title}</h2>
        </div>

        <div className="bg-slate-900/90 border-2 border-slate-700 p-4 text-lg leading-relaxed text-slate-200">
          {message}
        </div>

        <div className="pt-2">
          <button
            onClick={() => {
              sounds.playClick();
              onNext();
            }}
            className="pixel-btn w-full py-3 px-6 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Я відкрив комірку №{boxNumber}, далі!</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};