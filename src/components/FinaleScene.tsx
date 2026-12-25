import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FINALE_CHEERS,
  FINALE_COLORS,
  type SceneId,
} from '../utils/birthdayLogic';
import { prefersReducedMotion } from '../utils/effects';

interface FinaleSceneProps {
  onNavigate: (scene: SceneId) => void;
}

export function FinaleScene({ onNavigate }: FinaleSceneProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const againRef = useRef<HTMLButtonElement | null>(null);
  const roundRef = useRef(0);
  const finaleTimerRef = useRef<number | null>(null);
  const cheerTimerRef = useRef<number | null>(null);
  const [cheer, setCheer] = useState('');
  const [accentBorder, setAccentBorder] = useState<string>('');
  const [awardSrc, setAwardSrc] = useState<string>('');

  const celebrate = useCallback((manual = false) => {
    const layer = document.getElementById('rain');
    const control = againRef.current;
    if (!layer) return;

    if (manual) roundRef.current += 1;
    const round = roundRef.current;
    const reduce = prefersReducedMotion();
    const bits = document.createDocumentFragment();
    const confettiCount = window.innerWidth < 600 ? 96 : 170;

    for (let i = 0; i < confettiCount; i++) {
      const s = document.createElement('span');
      const tone = FINALE_COLORS[(i + round) % FINALE_COLORS.length];
      s.style.setProperty('--tone', tone);
      s.style.setProperty('--size', `${4 + Math.random() * 5}px`);
      s.style.left = `${Math.random() * 100}%`;
      s.style.setProperty('--delay', `${Math.random() * 1.35}s`);
      s.style.setProperty('--duration', `${2.7 + Math.random() * 2.8}s`);
      s.style.setProperty('--drift', `${(Math.random() - 0.5) * 220}px`);
      s.style.setProperty(
        '--turn',
        `${(Math.random() > 0.5 ? 1 : -1) * (400 + Math.random() * 640)}deg`,
      );
      if (reduce) s.style.top = `${Math.random() * 100}%`;
      bits.append(s);
    }

    const labels = ['{ }', 'py', '( )', '∞', '01'];
    for (let i = 0; i < 10; i++) {
      const b = document.createElement('div');
      b.className = 'floatBall';
      const side = i % 2 ? 'right' : 'left';
      const offset =
        window.innerWidth < 600
          ? -2 + Math.random() * 5
          : 3 + (Math.floor(i / 2) % 2) * 11 + Math.random() * 2;
      b.style[side] = `${offset}%`;
      b.style.setProperty(
        '--delay',
        `${Math.floor(i / 2) * 1.3 + Math.random() * 0.4}s`,
      );
      b.style.setProperty('--duration', `${6.8 + Math.random() * 2.1}s`);
      b.style.setProperty(
        '--tilt',
        `${(i % 2 ? -1 : 1) * (5 + Math.random() * 10)}deg`,
      );
      b.style.setProperty('--tone', FINALE_COLORS[(round + i) % 5]);
      if (reduce) b.style.top = `${i * 9 + 2}%`;
      const bold = document.createElement('b');
      bold.textContent = labels[i % 5];
      b.append(bold);
      bits.append(b);
    }

    layer.replaceChildren(bits);

    if (finaleTimerRef.current !== null) {
      window.clearTimeout(finaleTimerRef.current);
    }
    if (!reduce) {
      finaleTimerRef.current = window.setTimeout(() => {
        layer.replaceChildren();
      }, 15500);
    }

    if (!manual || !control) return;
    const r = control.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;

    if (!reduce) {
      for (let j = 0; j < 56; j++) {
        const piece = document.createElement('div');
        piece.className = 'jet';
        piece.style.left = `${x}px`;
        piece.style.top = `${y}px`;
        piece.style.background = FINALE_COLORS[j % 6];
        piece.style.setProperty(
          '--lift',
          `-${70 + Math.random() * Math.min(450, window.innerHeight * 0.54)}px`,
        );
        piece.style.setProperty(
          '--dx',
          `${(Math.random() - 0.5) * Math.min(760, window.innerWidth * 1.45)}px`,
        );
        piece.style.setProperty('--life', `${1.2 + Math.random() * 0.9}s`);
        layer.append(piece);
        window.setTimeout(() => piece.remove(), 2200);
      }
    }

    setCheer(FINALE_CHEERS[(round - 1) % FINALE_CHEERS.length]);
    setAccentBorder(FINALE_COLORS[round % 5]);
    if (cheerTimerRef.current !== null) {
      window.clearTimeout(cheerTimerRef.current);
    }
    cheerTimerRef.current = window.setTimeout(() => {
      setCheer('');
      setAccentBorder('');
    }, 2400);
  }, []);

  useEffect(() => {
    let cancelled = false;
    roundRef.current = 0;
    celebrate(false);

    async function makeGift() {
      const art = document.createElement('canvas');
      art.width = 1440;
      art.height = 1140;
      const c = art.getContext('2d');
      if (!c) return;
      await document.fonts.ready;
      if (cancelled) return;

      const g = c.createRadialGradient(720, 0, 50, 720, 380, 1000);
      g.addColorStop(0, '#193c76');
      g.addColorStop(1, '#040b20');
      c.fillStyle = g;
      c.fillRect(0, 0, 1440, 1140);
      c.strokeStyle = '#e5b96a';
      c.lineWidth = 3;
      c.strokeRect(34, 34, 1372, 1072);
      c.lineWidth = 1;
      c.strokeRect(47, 47, 1346, 1046);

      const gold = '#ffda87';
      const light = '#fff9ea';
      const muted = '#c3dbff';

      const line = (
        s: string,
        y: number,
        size: number,
        color: string,
        font = 'dm',
      ) => {
        c.fillStyle = color;
        c.font = `${size}px ${font}`;
        c.textAlign = 'center';
        c.fillText(s, 720, y, 1230);
      };

      for (let i = 0; i < 72; i++) {
        c.fillStyle = i % 2 ? '#ffc55a' : '#8cb1ff';
        c.fillRect(
          (i % 2 ? 80 : 1220) + Math.random() * 135,
          70 + Math.random() * 980,
          4,
          4,
        );
      }

      line('25 DECEMBER 2026     /     birthday.py', 130, 30, muted, 'monospace');
      line('Certificate of Appreciation', 258, 78, gold, 'book');
      line('To my Python teacher', 350, 38, light);
      line('Krishnapal Yadav Sir', 478, 90, light, 'book');
      line('✦', 574, 46, gold, 'serif');
      line('For helping me follow a loop, write a function,', 642, 42, light);
      line('and see how objects bring a class to life.', 699, 42, light);
      line('Most of all, for giving me the confidence to try.', 759, 42, light);
      line('Student().thank_you()   # Thank you, Sir!', 827, 32, muted, 'monospace');
      line('Happy Birthday, Sir!', 910, 68, gold, 'sign');
      line('With gratitude, your Python student', 992, 34, light);
      line('PW Institute of Innovation', 1047, 30, muted);

      setAwardSrc(art.toDataURL('image/png'));
    }

    makeGift();

    return () => {
      cancelled = true;
      if (finaleTimerRef.current !== null) {
        window.clearTimeout(finaleTimerRef.current);
      }
      if (cheerTimerRef.current !== null) {
        window.clearTimeout(cheerTimerRef.current);
      }
      document.getElementById('rain')?.replaceChildren();
    };
  }, [celebrate]);

  return (
    <section>
      <small>25 December · birthday.py</small>
      <div id="show">
        <img
          style={{ opacity: 1 }}
          src="/assets/portrait.png"
          alt="Krishnapal Yadav Sir"
        />
      </div>
      <h2>
        <strong>Happy Birthday, Sir!</strong>
      </h2>
      <p className="endtext">
        Sir, meri taraf se aaj ke liye ek chhoti si class likhi hai. Is baar
        student main hoon.
      </p>
      <pre className="thanks">
        <b>class</b> Student:{'\n'}
        {'    '}
        <b>def</b> thank_you(self):{'\n'}
        {'        '}
        <b>return</b> <em>"Thank you, Sir!"</em>
        {'\n\n'}me = Student(){'\n'}print(me.thank_you())
      </pre>
      <p className="lastLine">
        I hope this year brings you plenty of those “Sir, chal gaya!” moments.
        Especially from me.
      </p>
      <div className="row">
        <button type="button" onClick={() => dialogRef.current?.showModal()}>
          View certificate
        </button>
        <button
          ref={againRef}
          type="button"
          className="ghost"
          id="againFx"
          style={accentBorder ? { borderColor: accentBorder } : undefined}
          onClick={() => celebrate(true)}
        >
          More confetti
        </button>
      </div>
      <div id="cheer" role="status">
        {cheer}
      </div>
      <button type="button" id="replay" onClick={() => onNavigate(0)}>
        Celebrate again
      </button>

      <dialog
        ref={dialogRef}
        id="gift"
        aria-label="Certificate of appreciation"
      >
        {awardSrc && (
          <img
            id="award"
            src={awardSrc}
            alt="Certificate of Appreciation for Krishnapal Yadav Sir from your Python student"
          />
        )}
        <div className="row">
          <a
            id="saveGift"
            href={awardSrc || '#'}
            download="Thank-you-Krishnapal-Sir.png"
          >
            Save certificate
          </a>
          <button
            type="button"
            className="ghost"
            onClick={() => dialogRef.current?.close()}
          >
            Close
          </button>
        </div>
      </dialog>
    </section>
  );
}
