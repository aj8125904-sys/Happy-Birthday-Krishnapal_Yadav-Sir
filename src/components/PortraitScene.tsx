import { useEffect, useRef, useState } from 'react';
import {
  PORTRAIT_SYMBOLS,
  computePortraitColor,
  type SceneId,
} from '../utils/birthdayLogic';
import { burst, flash, prefersReducedMotion } from '../utils/effects';

interface PortraitSceneProps {
  onNavigate: (scene: SceneId) => void;
}

export function PortraitScene({ onNavigate }: PortraitSceneProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [replayKey, setReplayKey] = useState(0);
  const [showNatural, setShowNatural] = useState(false);
  const [modeReady, setModeReady] = useState(false);
  const [canvasFailed, setCanvasFailed] = useState(false);
  const [log, setLog] = useState('Turning Python into a portrait…');

  useEffect(() => {
    let cancelled = false;
    let rafId = 0;

    setShowNatural(false);
    setModeReady(false);
    setCanvasFailed(false);
    setLog('Turning Python into a portrait…');

    async function run() {
      const img = imgRef.current;
      const cv = canvasRef.current;
      if (!img || !cv) return;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      try {
        await img.decode();
        if (cancelled) return;

        ctx.clearRect(0, 0, 510, 510);
        ctx.drawImage(img, -30.6, 35.7, 612, 584.46);
        const p = ctx.getImageData(0, 0, 510, 510).data;

        const pts: Array<[number, number, number, number, number, number]> = [];
        for (let y = 0; y < 510; y += 3) {
          for (let x = 0; x < 510; x += 3) {
            const i = (y * 510 + x) * 4;
            if (p[i + 3] < 100 || (x - 255) ** 2 + (y - 255) ** 2 > 254 ** 2) {
              continue;
            }
            const a = Math.random() * 6.28;
            const z = Math.random() * 2 - 1;
            const r = Math.sqrt(1 - z * z) * 162;
            pts.push([x, y, a, r, z * 162, (p[i] + p[i + 1] + p[i + 2]) / 765]);
          }
        }

        const start = performance.now();
        const reduce = prefersReducedMotion();

        const renderCode = () => {
          ctx.clearRect(0, 0, 510, 510);
          ctx.globalAlpha = 0.65;
          ctx.filter =
            'grayscale(100%) sepia(100%) hue-rotate(170deg) saturate(180%) contrast(130%)';
          ctx.drawImage(img, -30.6, 35.7, 612, 584.46);
          ctx.filter = 'none';
          ctx.font = 'bold 9px monospace';
          for (let y = 3; y < 510; y += 9) {
            for (let x = 0; x < 510; x += 5) {
              const i = (y * 510 + x) * 4;
              if (p[i + 3] < 110) continue;
              const v = (p[i] + p[i + 1] + p[i + 2]) / 765;
              ctx.globalAlpha = 0.48 + 0.5 * v;
              ctx.fillStyle = computePortraitColor(v);
              ctx.fillText(
                PORTRAIT_SYMBOLS[(x / 5 + Math.floor(y / 9) * 13) % PORTRAIT_SYMBOLS.length],
                x,
                y + 3,
              );
            }
          }
          ctx.globalAlpha = 1;
          setModeReady(true);
        };

        const frame = (now: number) => {
          if (cancelled) return;
          const t = (now - start) / 1000;
          let u = Math.min(1, Math.max(0, (t - 1.4) / 2.2));
          u = u * u * (3 - 2 * u);
          ctx.clearRect(0, 0, 510, 510);
          for (const [x, y, a, r, z, l] of pts) {
            ctx.fillStyle = l > 0.58 ? '#ffe3a0' : '#95beff';
            ctx.globalAlpha = 0.08 + 0.92 * l;
            ctx.fillRect(
              (255 + Math.cos(a + t * 1.7) * r) * (1 - u) + x * u,
              (255 + z) * (1 - u) + y * u,
              1 + l * 1.6,
              1 + l * 1.6,
            );
          }
          if (t < 3.9 && !reduce) {
            rafId = requestAnimationFrame(frame);
          } else {
            renderCode();
            flash(window.innerWidth / 2, window.innerHeight * 0.46, '#b8d8ff');
            setLog('print("Thank you, Krishnapal Sir!")');
            burst(window.innerWidth * 0.2, window.innerHeight * 0.4, 32);
            burst(window.innerWidth * 0.8, window.innerHeight * 0.4, 32);
          }
        };

        rafId = requestAnimationFrame(frame);
      } catch {
        if (!cancelled) {
          setCanvasFailed(true);
          setLog('Thank you, Krishnapal Sir!');
        }
      }
    }

    run();
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [replayKey]);

  return (
    <section>
      <small>portrait.py</small>
      <h2>Krishnapal Yadav Sir</h2>
      <div id="show" className={showNatural ? 'natural' : ''}>
        <img
          ref={imgRef}
          src="/assets/portrait.png"
          id="face"
          alt="Krishnapal Yadav Sir"
          style={canvasFailed ? { opacity: 1 } : undefined}
        />
        {!canvasFailed && <canvas ref={canvasRef} width={510} height={510} />}
      </div>
      <p>
        <code id="log">{log}</code>
      </p>
      <div className="row">
        {modeReady && !canvasFailed && (
          <button
            type="button"
            id="mode"
            className="ghost"
            onClick={() => setShowNatural((v) => !v)}
          >
            {showNatural ? 'Show code art' : 'Show photo'}
          </button>
        )}
        <button
          type="button"
          className="ghost"
          onClick={() => setReplayKey((k) => k + 1)}
        >
          Replay
        </button>
        <button type="button" onClick={() => onNavigate(3)}>
          Start the party
        </button>
      </div>
    </section>
  );
}
