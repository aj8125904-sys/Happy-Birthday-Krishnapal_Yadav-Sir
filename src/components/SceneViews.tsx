import { useEffect, useState, type MouseEvent } from 'react';
import {
  BALLOON_LABELS,
  BALLOON_WISHES,
  WISH_OPTIONS,
  formatCelebrateCall,
  formatPinDots,
  type SceneId,
} from '../utils/birthdayLogic';
import { burst, puff, salute } from '../utils/effects';
import { LockIcon } from './Icons';

export function IntroScene({
  onNavigate,
}: {
  onNavigate: (scene: SceneId) => void;
}) {
  return (
    <section id="intro">
      <article>
        <small>25 December 2026</small>
        <h1>
          <strong>Happy Birthday,</strong>Krishnapal Sir!
        </h1>
        <p>
          You taught me how to write a loop.
          <br />I wrote one for your birthday.
        </p>
        <button type="button" onClick={() => onNavigate(1)}>
          <LockIcon /> Unlock your surprise
        </button>
      </article>
      <img
        onClick={() => onNavigate(1)}
        src="/assets/envelope.jpg"
        alt="A blue birthday envelope sealed with a golden code symbol"
      />
    </section>
  );
}

export function PinScene({
  pin,
  error,
  onKey,
}: {
  pin: string;
  error: boolean;
  onKey: (key: string) => void;
}) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '↺', '0', '⌫'];
  return (
    <section>
      <small>birthday.lock</small>
      <h2>A birthday PIN</h2>
      <p>
        Day first, then month, Sir. <b>DDMM</b>
      </p>
      <div id="dots" aria-label={`Entered ${pin.length} of 4 digits`}>
        {formatPinDots(pin)}
      </div>
      <div className="keys">
        {keys.map((label) => (
          <button
            type="button"
            key={label}
            className="ghost"
            aria-label={
              label === '↺'
                ? 'Clear PIN'
                : label === '⌫'
                  ? 'Backspace'
                  : `Digit ${label}`
            }
            onClick={() => onKey(label)}
          >
            {label}
          </button>
        ))}
      </div>
      <p id="hint" hidden={!error} aria-live="polite">
        Try again, Sir
      </p>
    </section>
  );
}

export function LightsScene({
  onNavigate,
}: {
  onNavigate: (scene: SceneId) => void;
}) {
  return (
    <section>
      <small>lights = False</small>
      <h2>Your turn, Sir.</h2>
      <p>I’ve written the code. Will you switch on the lights?</p>
      <button type="button" onClick={() => onNavigate(2)}>
        Turn on the lights
      </button>
    </section>
  );
}

export function BalloonsScene({
  onNavigate,
  muted,
  songPaused,
}: {
  onNavigate: (scene: SceneId) => void;
  muted: boolean;
  songPaused: boolean;
}) {
  const [popped, setPopped] = useState<boolean[]>([false, false, false, false]);
  const [lastIndex, setLastIndex] = useState<number | null>(null);
  const count = popped.filter(Boolean).length;

  useEffect(() => {
    if (count !== 4) return;
    const t1 = window.setTimeout(
      () => salute(window.innerWidth * 0.2, window.innerHeight * 0.35, 0),
      550,
    );
    const t2 = window.setTimeout(
      () => salute(window.innerWidth * 0.8, window.innerHeight * 0.35, 1),
      910,
    );
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [count]);

  const handlePop = (e: MouseEvent<HTMLButtonElement>, i: number) => {
    if (popped[i]) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    setPopped((prev) => prev.map((v, idx) => (idx === i ? true : v)));
    setLastIndex(i);
    puff(muted, songPaused);
    salute(x, y, i);
    burst(x, y, 28);
  };

  return (
    <section>
      <small>pop()</small>
      <h2>Pop the balloons</h2>
      <p>I tucked a wish inside each one, Sir.</p>
      <div className="balls">
        {count < 4 ? (
          BALLOON_LABELS.map((label, i) => (
            <button
              type="button"
              key={label}
              className={`ball${popped[i] ? ' popped' : ''}`}
              disabled={popped[i]}
              aria-label={`Pop balloon ${label}`}
              onClick={(e) => handlePop(e, i)}
            >
              {label}
            </button>
          ))
        ) : (
          <strong className="joy">Happy Birthday!</strong>
        )}
      </div>
      <div id="wish" aria-live="polite">
        {lastIndex === null ? (
          'Tap a balloon to open it.'
        ) : (
          <>
            <div className="reveal" key={lastIndex}>
              <code>{BALLOON_WISHES[lastIndex][0]}</code>
              <p>{BALLOON_WISHES[lastIndex][1]}</p>
            </div>
            {count < 4 && <code>{count} of 4 opened</code>}
          </>
        )}
      </div>
      <div id="next">
        {count === 4 && (
          <button type="button" onClick={() => onNavigate(10)}>
            Find the bug
          </button>
        )}
      </div>
    </section>
  );
}

export function DebugScene({
  onNavigate,
}: {
  onNavigate: (scene: SceneId) => void;
}) {
  const [fixed, setFixed] = useState(false);

  const handleFix = () => {
    setFixed(true);
    burst();
  };

  return (
    <section>
      <small>debug.py</small>
      <h2>One tiny bug, Sir</h2>
      <div className="debug">
        <pre>
          <b>def</b> wish()
          {fixed ? (
            <em>:</em>
          ) : (
            <button
              type="button"
              id="missing"
              aria-label="Add missing colon"
              onClick={handleFix}
            >
              ?
            </button>
          )}
          {'\n    '}print(<em>"Happy Birthday, Sir!"</em>)
          {'\n\n'}wish()
        </pre>
        <div id="diagnosis">
          {fixed ? (
            <>
              <code>Happy Birthday, Sir!</code>
              <p>
                Ek colon reh gaya tha, Sir. Is baar cake se pehle bug fix ho
                gaya!
              </p>
              <button type="button" onClick={() => onNavigate(4)}>
                Run the birthday loop
              </button>
            </>
          ) : (
            <>
              <code>SyntaxError: expected ':'</code>
              <p>Tap the question mark to add the missing colon.</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export function WishesScene({
  onNavigate,
}: {
  onNavigate: (scene: SceneId) => void;
}) {
  const [selected, setSelected] = useState(0);
  const [runCount, setRunCount] = useState(0);
  const [output, setOutput] = useState<readonly string[] | null>(null);

  const handleSelect = (i: number) => {
    setSelected(i);
    setOutput(null);
  };

  const handleRun = () => {
    setOutput(WISH_OPTIONS[selected][1]);
    setRunCount((c) => c + 1);
    salute(window.innerWidth * 0.7, window.innerHeight * 0.42, selected);
  };

  return (
    <section>
      <small>wishes.py</small>
      <h2>A loop of good wishes</h2>
      <div className="studio">
        <div className="terminal">
          <div className="bar">
            <b>● ● ●</b> &nbsp; wishes.py
          </div>
          <pre>
            <b>def</b> celebrate(wishes):{'\n    '}
            <b>for</b> wish <b>in</b> wishes:{'\n        '}print(wish)
            {'\n\n'}
            <em id="arg">{formatCelebrateCall(WISH_OPTIONS[selected][1])}</em>
          </pre>
          <div id="console">
            {output
              ? output.map((wish, i) => (
                  <div
                    key={`${runCount}-${wish}`}
                    className="result"
                    style={{ animationDelay: `${i * 0.19}s` }}
                  >
                    {wish}
                  </div>
                ))
              : 'Run the loop to open three wishes.'}
          </div>
        </div>
        <div className="tools">
          <code># What would you like more of, Sir?</code>
          <div className="row">
            {WISH_OPTIONS.map(([label], i) => (
              <button
                type="button"
                key={label}
                className="ghost choice"
                aria-pressed={selected === i}
                onClick={() => handleSelect(i)}
              >
                {label}
              </button>
            ))}
          </div>
          <button type="button" onClick={handleRun}>
            ▶ &nbsp; Run wishes.py
          </button>
          <div id="next">
            {output && (
              <button type="button" onClick={() => onNavigate(5)}>
                Bring out the cake
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function MedalScene({
  onNavigate,
}: {
  onNavigate: (scene: SceneId) => void;
}) {
  return (
    <section>
      <small>A note from your student</small>
      <h2>This one’s for you, Sir</h2>
      <div className="medal">
        <div className="orbit" aria-hidden="true">
          <span>{'{ }'}</span>
          <span>py</span>
          <span>{'</>'}</span>
          <span>∞</span>
        </div>
        <div className="photo">
          <img
            src="/assets/smiling.jpg"
            alt="Krishnapal Yadav Sir smiling outdoors"
          />
        </div>
      </div>
      <p className="tribute">
        Krishnapal Yadav Sir
        <br />
        <code>There’s something I wanted to say after class.</code>
      </p>
      <button type="button" onClick={() => onNavigate(7)}>
        Read my letter
      </button>
    </section>
  );
}

export function LetterScene({
  onNavigate,
  lyrics,
}: {
  onNavigate: (scene: SceneId) => void;
  lyrics: { show: boolean; second: boolean };
}) {
  return (
    <section>
      <article className="note">
        <div className="letterTop">
          <span>25 December 2026</span>
          <span aria-hidden="true">✦</span>
          <div
            id="words"
            hidden={!lyrics.show}
            className={lyrics.second ? 'second' : undefined}
          >
            <span>You are the best,</span> <span>our wonderful teacher.</span>
          </div>
        </div>
        <h2>Dear Krishnapal Sir,</h2>
        <p>
          Kal college mein aapke liye teen cakes the. Aaj socha, Python padhane
          wale Sir ko birthday pe kya doon? Phir laga, jo aapse seekha hai, usi
          se kuch banaata hoon.
        </p>
        <p>
          Pehle jab kisi loop ka output galat aata tha, main seedha answer
          dekhna chahta tha. Ab khud se ek sawaal poochta hoon, “Achha, yeh ek
          baar extra kyun chala?”
        </p>
        <p className="heartline">
          I still get stuck, Sir. But now I’m curious about where I went wrong.
          Thank you for that.
        </p>
        <p>
          Functions mein <code>return</code> ka matlab toh samajh aa gaya tha.
          Bas aaj pehli baar socha ki main aapko kya return kar sakta hoon.
        </p>
        <p>
          So here’s my answer. A little birthday surprise, written in the
          language you’re teaching me.
        </p>
        <p>
          Happy Birthday, Sir! Agar abhi aap muskura rahe hain, toh mera program
          chal gaya.
        </p>
        <div className="signature">
          With gratitude,
          <br />
          <b>Your Python student</b>
          <br />
          <span>PW Institute of Innovation</span>
        </div>
      </article>
      <br />
      <button type="button" onClick={() => onNavigate(8)}>
        One last wish
      </button>
    </section>
  );
}
