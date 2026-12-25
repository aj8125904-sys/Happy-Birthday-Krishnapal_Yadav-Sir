import { useEffect, useRef, useState } from 'react';
import {
  SMILE_LINES,
  computeSmileColor,
  type SceneId,
} from '../utils/birthdayLogic';

interface SmileArtSceneProps {
  onNavigate: (scene: SceneId) => void;
}

export function SmileArtScene({ onNavigate }: SmileArtSceneProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function render() {
      const canvas = canvasRef.current;
      const img = imgRef.current;
      if (!canvas || !img) return;
      const c = canvas.getContext('2d', { willReadFrequently: true });
      if (!c) return;

      try {
        await img.decode();
        if (cancelled) return;
        c.drawImage(img, 45, 570, 630, 630, 0, 0, 840, 840);
        const pixels = c.getImageData(0, 0, 840, 840).data;
        c.fillStyle = '#040d21';
        c.fillRect(0, 0, 840, 840);
        c.globalAlpha = 0.48;
        c.filter = 'grayscale(1) contrast(1.4)';
        c.drawImage(img, 45, 570, 630, 630, 0, 0, 840, 840);
        c.filter = 'none';
        c.font = 'bold 12px monospace';
        c.textBaseline = 'middle';

        for (let y = 5; y < 840; y += 11) {
          const line = SMILE_LINES[Math.floor(y / 11) % SMILE_LINES.length];
          for (let x = 0; x < 840; x += 7) {
            const i = (y * 840 + x) * 4;
            const v =
              (pixels[i] * 0.3 + pixels[i + 1] * 0.6 + pixels[i + 2] * 0.1) /
              255;
            c.globalAlpha = Math.min(1, 0.22 + v);
            c.fillStyle = computeSmileColor(v);
            c.fillText(line[(x / 7 + Math.floor(y / 11) * 7) % line.length], x, y);
          }
        }
        c.globalAlpha = 1;
        setDownloadUrl(canvas.toDataURL('image/png'));
      } catch {
        if (!cancelled) {
          setFailed(true);
        }
      }
    }

    render();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section>
      <small>smile.py</small>
      <h2>A smile in Python</h2>
      <div className="art">
        <img
          ref={imgRef}
          hidden={!failed}
          id="smiling"
          alt="Krishnapal Sir smiling"
          src="/assets/smiling.jpg"
        />
        {!failed && (
          <canvas
            ref={canvasRef}
            id="matrix"
            width={840}
            height={840}
            aria-label="Krishnapal Sir’s smile drawn with Python characters"
          />
        )}
      </div>
      <p>
        <code>while True: keep_smiling()</code>
      </p>
      <div className="row">
        {downloadUrl && (
          <a
            id="saveArt"
            className="ghost"
            href={downloadUrl}
            download="Krishnapal-Sir-code.png"
          >
            Save code art
          </a>
        )}
        <button type="button" onClick={() => onNavigate(6)}>
          See the photo
        </button>
      </div>
    </section>
  );
}
