import React, { useEffect, useRef } from 'react';
import { sounds } from '../utils/soundEffects';
import { ShieldAlert, ArrowRight, Flame } from 'lucide-react';

interface CinematicProps {
  barrierNumber: number;
  onFinish: () => void;
}

export const FullscreenCinematic: React.FC<CinematicProps> = ({ barrierNumber, onFinish }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    sounds.playExplosion();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    // Розпечені іскри з гравітацією та шлейфом
    const sparks = Array.from({ length: 130 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 16 + 4;
      return {
        x: w / 2,
        y: h / 2,
        prevX: w / 2,
        prevY: h / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        life: 1,
        decay: Math.random() * 0.015 + 0.008,
        color: Math.random() > 0.35 ? '#fbbf24' : '#38bdf8',
      };
    });

    // Клуби диму і морозного пару після вибуху
    const smoke = Array.from({ length: 35 }, () => ({
      x: w / 2 + (Math.random() - 0.5) * 140,
      y: h / 2 + (Math.random() - 0.5) * 140,
      vx: (Math.random() - 0.5) * 2.5,
      vy: (Math.random() - 0.5) * 2.5 - 0.8,
      r: Math.random() * 70 + 40,
      alpha: 0.25,
    }));

    const render = () => {
      // Напівпрозора заливка для ефекту руху (motion blur)
      ctx.fillStyle = 'rgba(6, 11, 20, 0.28)';
      ctx.fillRect(0, 0, w, h);

      // Дим і пар
      smoke.forEach((s) => {
        if (s.alpha <= 0) return;
        const grad = ctx.createRadialGradient(s.x, s.y, 5, s.x, s.y, s.r);
        grad.addColorStop(0, `rgba(148, 163, 184, ${s.alpha})`);
        grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        s.x += s.vx;
        s.y += s.vy;
        s.r += 0.6;
        s.alpha -= 0.002;
      });

      // Розпечені іскри зі шлейфами
      sparks.forEach((sp) => {
        if (sp.life <= 0) return;
        ctx.strokeStyle = sp.color;
        ctx.globalAlpha = sp.life;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(sp.prevX, sp.prevY);
        ctx.lineTo(sp.x, sp.y);
        ctx.stroke();

        sp.prevX = sp.x;
        sp.prevY = sp.y;
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.35; // Гравітація
        sp.vx *= 0.98;
        sp.life -= sp.decay;
      });
      ctx.globalAlpha = 1;

      animId = requestAnimationFrame(render);
    };

    render();

    const handleResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [barrierNumber]);

  return (
    <div className="fixed inset-0 z-50 bg-[#060b14] flex flex-col items-center justify-between p-6 overflow-hidden select-none frost-vignette">
      {/* Початковий сліпучий спалах вибуху */}
      <div className="fixed inset-0 bg-cyan-200 pointer-events-none animate-flash z-30" />

      {/* Полотно з іскрами та димом */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none animate-shake" />

      {/* Декоративні тріщини на візорі шолома (SVG) */}
      <svg className="absolute top-0 right-0 w-72 h-72 opacity-35 pointer-events-none text-cyan-200" viewBox="0 0 200 200" fill="none">
        <path d="M200 0 L145 55 L160 85 L110 115 M145 55 L105 45 L80 70 M160 85 L185 120" stroke="currentColor" strokeWidth="1.5" />
      </svg>

      {/* Верхній індикатор тривоги */}
      <div className="relative z-10 flex items-center justify-between w-full max-w-2xl">
        <div className="flex items-center gap-2 px-3.5 py-2 bg-red-950/90 border-2 border-red-500 text-red-400 text-xs font-bold uppercase tracking-widest shadow-[0_0_20px_rgba(239,68,68,0.5)]">
          <ShieldAlert className="w-4 h-4 animate-pulse" />
          <span>ПЕРИМЕТР ПРОРВАНО // РУБІЖ #{barrierNumber}</span>
        </div>
        <span className="text-xs text-cyan-400 font-mono hidden sm:block">PRESSURE DROP DETECTED</span>
      </div>

      {/* Центральний напис */}
      <div className="relative z-10 text-center space-y-3 my-auto pointer-events-none">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-500/20 border-2 border-amber-400 text-amber-300 shadow-[0_0_40px_rgba(251,191,36,0.5)] mb-2">
          <Flame className="w-9 h-9 text-amber-400" />
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-wider uppercase drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
          Захист знищено!
        </h2>
        <p className="text-cyan-200/80 text-sm sm:text-base max-w-md mx-auto font-mono">
          Хвиля холодного пару заповнює шлюз. Доступ до наступного рівня відкрито.
        </p>
      </div>

      {/* Нижня панель переходу */}
      <div className="relative z-10 max-w-xl w-full pixel-box bg-slate-900/90 p-6 text-center space-y-4 border-2 border-cyan-500/40 backdrop-blur-md">
        <p className="text-slate-200 text-sm sm:text-base">
          Бар'єр №{barrierNumber} більше не перекриває тунель. Штаб передає координати наступного сектора.
        </p>
        <button
          onClick={() => {
            sounds.playClick();
            onFinish();
          }}
          className="pixel-btn w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-lg flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Продовжити операцію</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};