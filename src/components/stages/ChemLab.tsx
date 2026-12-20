import React, { useState } from 'react';
import { CHEM_INGREDIENTS, CORRECT_CHEM_SEQUENCE } from '../../data/gameData';
import { FlaskConical, Flame, RotateCcw, BrickWall } from 'lucide-react';
import { sounds } from '../../utils/soundEffects';

interface Props {
  onComplete: () => void;
}

export const ChemLab: React.FC<Props> = ({ onComplete }) => {
  const [addedIds, setAddedIds] = useState<string[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isExploding, setIsExploding] = useState(false);

  const handleAddIngredient = (id: string) => {
    if (addedIds.includes(id) || isExploding) return;
    setStatusMsg(null);
    setAddedIds((prev) => [...prev, id]);
  };

  const handleSynthesize = () => {
    if (addedIds.length !== CORRECT_CHEM_SEQUENCE.length) {
      setStatusMsg('Недостатньо компонентів для стабільної реакції!');
      return;
    }

    const isExactMatch = addedIds.every((val, idx) => val === CORRECT_CHEM_SEQUENCE[idx]);

    if (!isExactMatch) {
      setStatusMsg('⚠️ Порушено порядок синтезу або додано зайвий реагент! Суміш закипіла, реактор очищено.');
      setAddedIds([]);
      return;
    }

    // Успішний підрив стіни!
    sounds.playExplosion();
    setIsExploding(true);
    setTimeout(() => {
      onComplete();
    }, 1200);
  };

  return (
    <div className={`pixel-box p-6 space-y-6 ${isExploding ? 'animate-shake bg-amber-950/60' : ''}`}>
      <div className="flex items-center justify-between border-b-2 border-slate-700 pb-4">
        <div className="flex items-center gap-2 text-amber-400 font-bold text-xl">
          <FlaskConical className="w-6 h-6" />
          <span>Етап 5: Синтез вибухівки</span>
        </div>
        <div className="flex items-center gap-1 text-slate-400 text-sm">
          <BrickWall className="w-4 h-4" />
          <span>Стіна сейфа: 100%</span>
        </div>
      </div>

      {/* Доступні реагенти */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {CHEM_INGREDIENTS.map((item) => {
          const isUsed = addedIds.includes(item.id);
          return (
            <button
              key={item.id}
              disabled={isUsed}
              onClick={() => handleAddIngredient(item.id)}
              className={`pixel-btn p-3 text-left flex items-center gap-3 cursor-pointer ${
                isUsed ? 'bg-slate-900 opacity-40 cursor-not-allowed' : 'bg-slate-800 hover:bg-slate-700'
              }`}
            >
              <span className={`w-14 py-1 text-center font-bold text-slate-950 text-sm shrink-0 ${item.color}`}>
                {item.symbol}
              </span>
              <div>
                <div className="font-bold text-white text-sm sm:text-base">{item.name}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Колба з поточним складом */}
      <div className="bg-slate-950 border-2 border-slate-700 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-400">Послідовність у реакторі:</span>
          <button
            type="button"
            onClick={() => {
              setAddedIds([]);
              setStatusMsg(null);
            }}
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Очистити колбу</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2 min-h-[36px] items-center">
          {addedIds.length === 0 ? (
            <span className="text-slate-600 text-sm italic">Реактор порожній...</span>
          ) : (
            addedIds.map((id, index) => {
              const ing = CHEM_INGREDIENTS.find((i) => i.id === id);
              return (
                <span key={id} className="px-3 py-1 bg-slate-800 border border-slate-600 text-sm font-bold text-emerald-300">
                  {index + 1}. {ing?.symbol}
                </span>
              );
            })
          )}
        </div>
      </div>

      {statusMsg && <p className="text-red-400 text-center font-semibold">{statusMsg}</p>}

      <button
        onClick={handleSynthesize}
        disabled={isExploding}
        className="pixel-btn w-full py-4 bg-red-600 hover:bg-red-500 text-white font-bold text-lg flex items-center justify-center gap-2 cursor-pointer"
      >
        <Flame className="w-6 h-6" />
        <span>{isExploding ? 'ДЕТОНАЦІЯ...' : 'Закласти заряд і підірвати стіну!'}</span>
      </button>
    </div>
  );
};