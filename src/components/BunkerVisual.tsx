import React, { useEffect, useRef } from 'react';
import { STAGE_STORY } from '../data/gameData';
import { Lock, ShieldAlert, Radio, Activity } from 'lucide-react';

interface BunkerVisualProps {
  stage: number;
}

export const BunkerVisual: React.FC<BunkerVisualProps> = ({ stage }) => {
  const story = STAGE_STORY[stage];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const w = (canvas.width = canvas.offsetWidth || 640);
    const h = (canvas.height = 240);

    const stageColors = ['', '#f59e0b', '#ef4444', '#a855f7', '#06b6d4', '#94a3b8'];
    const activeColor = stageColors[stage] || '#10b981';

    // Клуби морозного пару
    const fogParticles = Array.from({ length: 35 }, () => ({
      x: Math.random() * w,
      y: h * 0.45 + Math.random() * (h * 0.55),
      r: Math.random() * 55 + 25,
      vx: (Math.random() - 0.5) * 0.65,
      alpha: Math.random() * 0.12 + 0.03,
    }));

    // Іскри від замикання замка
    const sparks = Array.from({ length: 18 }, () => ({
      x: w / 2,
      y: h / 2,
      vx: (Math.random() - 0.5) * 4,
      vy: Math.random() * 3 + 1,
      life: Math.random(),
    }));

    let tick = 0;

    // Допоміжна функція для жовто-чорних попереджувальних смуг
    const drawHazardStripes = (x: number, y: number, width: number, height: number) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, width, height);
      ctx.clip();

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x, y, width, height);

      ctx.fillStyle = '#eab308';
      const step = 12;
      for (let i = -height; i < width + height; i += step * 2) {
        ctx.beginPath();
        ctx.moveTo(x + i, y);
        ctx.lineTo(x + i + step, y);
        ctx.lineTo(x + i + step - height, y + height);
        ctx.lineTo(x + i - height, y + height);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    };

    const render = () => {
      tick += 0.025;

      // 1. Глибокий фон бункера з холодним світлом у центрі
      const bgGrad = ctx.createRadialGradient(w / 2, h * 0.45, 10, w / 2, h * 0.5, w * 0.7);
      bgGrad.addColorStop(0, '#162c46');
      bgGrad.addColorStop(0.5, '#09111e');
      bgGrad.addColorStop(1, '#020408');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Внутрішня камера за дверима (видно, коли стулки розходяться або на 6 етапі)
      // Підлога з рейками
      ctx.fillStyle = '#070b12';
      ctx.beginPath();
      ctx.moveTo(w * 0.25, h);
      ctx.lineTo(w * 0.4, h * 0.62);
      ctx.lineTo(w * 0.6, h * 0.62);
      ctx.lineTo(w * 0.75, h);
      ctx.closePath();
      ctx.fill();

      // Рейки та шпали в перспективі
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.38, h); ctx.lineTo(w * 0.45, h * 0.62);
      ctx.moveTo(w * 0.62, h); ctx.lineTo(w * 0.55, h * 0.62);
      ctx.stroke();

      // Головний сейф у глибині тунелю
      const vaultW = w * 0.22;
      const vaultH = h * 0.42;
      const vaultX = (w - vaultW) / 2;
      const vaultY = h * 0.24;

      // Світіння сейфа
      const vaultGlow = ctx.createRadialGradient(w / 2, vaultY + vaultH / 2, 5, w / 2, vaultY + vaultH / 2, vaultW * 1.1);
      vaultGlow.addColorStop(0, stage >= 6 ? 'rgba(16, 185, 129, 0.35)' : 'rgba(245, 158, 11, 0.25)');
      vaultGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = vaultGlow;
      ctx.fillRect(vaultX - 40, vaultY - 30, vaultW + 80, vaultH + 60);

      // Корпус сейфа з об'ємним металевим градієнтом
      const metalGrad = ctx.createLinearGradient(vaultX, vaultY, vaultX + vaultW, vaultY + vaultH);
      metalGrad.addColorStop(0, '#475569');
      metalGrad.addColorStop(0.5, '#1e293b');
      metalGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = metalGrad;
      ctx.fillRect(vaultX, vaultY, vaultW, vaultH);

      ctx.strokeStyle = stage >= 6 ? '#10b981' : '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(vaultX, vaultY, vaultW, vaultH);

      // Кодовий замок сейфа
      ctx.beginPath();
      ctx.arc(w / 2 + vaultW * 0.18, vaultY + vaultH * 0.5, 10, 0, Math.PI * 2);
      ctx.fillStyle = stage >= 6 ? '#10b981' : '#fbbf24';
      ctx.fill();

      // 3. Броньовані розсувні стулки дверей (якщо stage < 6)
      if (stage < 6) {
        // Стулки поступово роз'їжджаються з кожним етапом
        const openRatio = (stage - 1) * 0.16;
        const maxDoorW = w * 0.34;
        const shift = maxDoorW * openRatio;

        // Тінь від дверей у глибину
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fillRect(w * 0.16, h * 0.08, w * 0.68, h * 0.84);

        // --- ЛІВА БРОНЬОВАНА СТУЛКА ---
        const lx = w * 0.16 - shift;
        const ly = h * 0.08;
        const dw = maxDoorW;
        const dh = h * 0.84;

        const leftGrad = ctx.createLinearGradient(lx, ly, lx + dw, ly);
        leftGrad.addColorStop(0, '#0f172a');
        leftGrad.addColorStop(0.6, '#1e293b');
        leftGrad.addColorStop(1, '#334155');

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + dw - 14, ly);
        ctx.lineTo(lx + dw, ly + dh * 0.25);
        ctx.lineTo(lx + dw - 14, ly + dh * 0.5);
        ctx.lineTo(lx + dw, ly + dh * 0.75);
        ctx.lineTo(lx + dw - 14, ly + dh);
        ctx.lineTo(lx, ly + dh);
        ctx.closePath();
        ctx.fillStyle = leftGrad;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#475569';
        ctx.stroke();

        // Ребра жорсткості та заклепки на лівій стулці
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(lx + 18, ly + 22, dw - 48, dh * 0.32);
        ctx.fillRect(lx + 18, ly + dh * 0.58, dw - 48, dh * 0.3);
        drawHazardStripes(lx + 10, ly + dh - 14, dw - 30, 8);
        ctx.restore();

        // --- ПРАВА БРОНЬОВАНА СТУЛКА ---
        const rx = w * 0.84 - dw + shift;
        const rightGrad = ctx.createLinearGradient(rx, ly, rx + dw, ly);
        rightGrad.addColorStop(0, '#334155');
        rightGrad.addColorStop(0.4, '#1e293b');
        rightGrad.addColorStop(1, '#0f172a');

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(rx + 14, ly);
        ctx.lineTo(rx + dw, ly);
        ctx.lineTo(rx + dw, ly + dh);
        ctx.lineTo(rx + 14, ly + dh);
        ctx.lineTo(rx, ly + dh * 0.75);
        ctx.lineTo(rx + 14, ly + dh * 0.5);
        ctx.lineTo(rx, ly + dh * 0.25);
        ctx.closePath();
        ctx.fillStyle = rightGrad;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#475569';
        ctx.stroke();

        // Ребра жорсткості та смуги на правій стулці
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(rx + 30, ly + 22, dw - 48, dh * 0.32);
        ctx.fillRect(rx + 30, ly + dh * 0.58, dw - 48, dh * 0.3);
        drawHazardStripes(rx + 20, ly + dh - 14, dw - 30, 8);
        ctx.restore();

        // --- ЦЕНТРАЛЬНИЙ ГЕРМОЗАТВІР (МАХОВИК + ІНДИКАТОРИ) ---
        if (stage === 1) {
          const cx = w / 2;
          const cy = h / 2;

          // Зовнішній броньований обід замка
          ctx.beginPath();
          ctx.arc(cx, cy, 38, 0, Math.PI * 2);
          ctx.fillStyle = '#0f172a';
          ctx.fill();
          ctx.lineWidth = 4;
          ctx.strokeStyle = '#475569';
          ctx.stroke();

          // Неонове кільце статусу
          ctx.beginPath();
          ctx.arc(cx, cy, 30, 0, Math.PI * 2);
          ctx.strokeStyle = activeColor;
          ctx.lineWidth = 2.5;
          ctx.stroke();

          // Спиці штурвала, що повільно посмикуються
          const jitter = Math.sin(tick * 6) * 0.04;
          for (let i = 0; i < 6; i++) {
            const ang = (i * Math.PI) / 3 + jitter;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(ang) * 10, cy + Math.sin(ang) * 10);
            ctx.lineTo(cx + Math.cos(ang) * 28, cy + Math.sin(ang) * 28);
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 3;
            ctx.stroke();
          }
        }

        // Іскри на стику дверей
        sparks.forEach((sp) => {
          ctx.fillStyle = activeColor;
          ctx.globalAlpha = sp.life;
          ctx.fillRect(sp.x, sp.y, 2.5, 2.5);
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.life -= 0.03;
          if (sp.life <= 0) {
            sp.x = w / 2 + (Math.random() - 0.5) * (shift * 2 + 10);
            sp.y = h * 0.25 + Math.random() * (h * 0.5);
            sp.vx = (Math.random() - 0.5) * 3.5;
            sp.vy = Math.random() * 2.5 + 0.5;
            sp.life = 1;
          }
        });
        ctx.globalAlpha = 1;
      }

      // 4. Масивна бетонно-сталева рама порталу (передній план)
      const frameGradL = ctx.createLinearGradient(0, 0, w * 0.17, 0);
      frameGradL.addColorStop(0, '#090d16');
      frameGradL.addColorStop(1, '#1e293b');
      ctx.fillStyle = frameGradL;
      ctx.fillRect(0, 0, w * 0.17, h);

      const frameGradR = ctx.createLinearGradient(w * 0.83, 0, w, 0);
      frameGradR.addColorStop(0, '#1e293b');
      frameGradR.addColorStop(1, '#090d16');
      ctx.fillStyle = frameGradR;
      ctx.fillRect(w * 0.83, 0, w * 0.17, h);

      // Верхня перемичка порталу
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h * 0.09);
      ctx.fillStyle = '#334155';
      ctx.fillRect(w * 0.16, h * 0.08, w * 0.68, 4);

      // Гідравлічні поршні з боків рами
      ctx.fillStyle = '#475569';
      ctx.fillRect(w * 0.13, h * 0.28, 18, 12);
      ctx.fillRect(w * 0.13, h * 0.68, 18, 12);
      ctx.fillRect(w * 0.87 - 18, h * 0.28, 18, 12);
      ctx.fillRect(w * 0.87 - 18, h * 0.68, 18, 12);

      // Сигнальні лампи на порталі (пульсують)
      const pulse = 0.5 + Math.sin(tick * 3) * 0.5;
      ctx.fillStyle = activeColor;
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.arc(w * 0.09, h * 0.2, 5, 0, Math.PI * 2);
      ctx.arc(w * 0.91, h * 0.2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // 5. Конус прожектора зверху крізь пар
      const beamGrad = ctx.createLinearGradient(w / 2, 0, w / 2, h);
      beamGrad.addColorStop(0, 'rgba(186, 230, 253, 0.14)');
      beamGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(w * 0.42, h * 0.09);
      ctx.lineTo(w * 0.58, h * 0.09);
      ctx.lineTo(w * 0.78, h);
      ctx.lineTo(w * 0.22, h);
      ctx.closePath();
      ctx.fill();

      // 6. Клуби холодного пару по підлозі
      fogParticles.forEach((p) => {
        const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.r);
        grad.addColorStop(0, `rgba(186, 230, 253, ${p.alpha})`);
        grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        p.x += p.vx;
        if (p.x < -p.r) p.x = w + p.r;
        if (p.x > w + p.r) p.x = -p.r;
      });

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [stage]);

  if (!story) return null;

  return (
    <div className="pixel-box p-4 sm:p-5 space-y-4 border-slate-700">
      <div className="w-full h-56 sm:h-60 bg-slate-950 border-2 border-slate-700 relative overflow-hidden frost-vignette">
        <canvas ref={canvasRef} className="w-full h-full block animate-camera" />

        {/* Тактичний HUD */}
        <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-mono pointer-events-none">
          <div className="flex items-center gap-1.5 text-cyan-300 bg-slate-950/85 px-2.5 py-1 border border-cyan-500/40">
            <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" />
            <span>ШЛЮЗ-0{stage} // БРОНЕДВЕРІ</span>
          </div>
          <div className="text-amber-300 bg-slate-950/85 px-2.5 py-1 border border-amber-500/40 flex items-center gap-1.5">
            {stage < 6 ? <ShieldAlert className="w-3.5 h-3.5 text-red-400 animate-bounce" /> : <Lock className="w-3.5 h-3.5 text-emerald-400" />}
            <span>ЗАХИСТ: {Math.max(0, 6 - stage)}/5</span>
          </div>
        </div>

        <div className="absolute bottom-2 left-3 flex items-center gap-1.5 text-[10px] font-mono text-slate-300 bg-slate-950/80 px-2 py-0.5 border border-slate-800">
          <Activity className="w-3 h-3 text-emerald-400 animate-pulse" />
          <span>ГЕРМОЗАТВІР: {stage >= 6 ? 'ВІДКРИТО' : `РОЗБЛОКОВАНО НА ${(stage - 1) * 20}%`}</span>
        </div>

        {/* Сканлайни монітора */}
        <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.22)_50%)] bg-[size:100%_4px] pointer-events-none" />
      </div>

      {/* Сюжетний брифінг */}
      <div className="bg-slate-900/90 border-l-4 border-emerald-500 p-3.5 text-left space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            📡 {story.sector}
          </span>
          <span className="text-xs text-amber-300 font-mono">
            Рубіж {stage} / 5
          </span>
        </div>
        <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
          {story.briefing}
        </p>
      </div>
    </div>
  );
};