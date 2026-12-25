import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import {
  computeCutFraction,
  computeMicThreshold,
  isWithinCutStart,
  isWithinCutTrack,
  shouldFinishCut,
  type SceneId,
} from '../utils/birthdayLogic';
import { burst, flash, prefersReducedMotion } from '../utils/effects';

interface CakeSceneProps {
  onNavigate: (scene: SceneId) => void;
}

type CakeStage = 'lit' | 'blowing' | 'out' | 'done';

export function CakeScene({ onNavigate }: CakeSceneProps) {
  const [stage, setStage] = useState<CakeStage>('lit');
  const [cutPercent, setCutPercent] = useState(0);
  const [cutHint, setCutHint] = useState(
    'Drag from the gold dot straight down the dotted line.',
  );
  const [micActive, setMicActive] = useState(false);
  const [micLabel, setMicLabel] = useState('Use microphone');
  const [micLevel, setMicLevel] = useState(0);
  const [micStatus, setMicStatus] = useState(
    'Tap to blow, or use your mic for 15 seconds. Sound stays on this device.',
  );
  const [meterVisible, setMeterVisible] = useState(false);

  const stageRef = useRef<CakeStage>('lit');
  stageRef.current = stage;
  const activePointerRef = useRef<number | null>(null);
  const guideRef = useRef<HTMLSpanElement | null>(null);
  const cakeRef = useRef<HTMLButtonElement | null>(null);
  const blowTimerRef = useRef<number | null>(null);
  const stopMicRef = useRef<(() => void) | null>(null);

  const releaseMic = () => {
    stopMicRef.current?.();
  };

  useEffect(() => {
    const onPageHide = () => releaseMic();
    const onVisibility = () => {
      if (document.hidden) releaseMic();
    };
    window.addEventListener('pagehide', onPageHide);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('visibilitychange', onVisibility);
      releaseMic();
      if (blowTimerRef.current !== null) {
        window.clearTimeout(blowTimerRef.current);
      }
    };
  }, []);

  const startBlow = () => {
    if (stageRef.current !== 'lit') return;
    releaseMic();
    stageRef.current = 'blowing';
    setStage('blowing');
    blowTimerRef.current = window.setTimeout(
      () => {
        stageRef.current = 'out';
        setStage('out');
        flash(window.innerWidth / 2, window.innerHeight * 0.45, '#ffce73');
      },
      prefersReducedMotion() ? 0 : 1750,
    );
  };

  const finishCut = () => {
    if (stageRef.current !== 'out') return;
    stageRef.current = 'done';
    activePointerRef.current = null;
    setCutPercent(100);
    setStage('done');
    burst();
  };

  const resetCut = () => {
    activePointerRef.current = null;
    setCutPercent(0);
    setCutHint('Start at the gold dot and drag straight down.');
  };

  const handleMicClick = async () => {
    if (micActive) {
      releaseMic();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) {
      setMicStatus('Mic unavailable here. Tap “Blow out the candles” instead.');
      return;
    }

    let stream: MediaStream | undefined;
    let ctx: AudioContext | undefined;
    let closed = false;
    let timer = 0;
    let frame = 0;

    const stop = (nextStatus?: string) => {
      if (closed) return;
      closed = true;
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => track.stop());
      if (ctx) {
        ctx.close().catch(() => {});
      }
      stopMicRef.current = null;
      setMicActive(false);
      setMeterVisible(false);
      setMicLevel(0);
      setMicLabel('Use microphone');
      setMicStatus(
        nextStatus ??
          'Mic off. You can also blow out the candles with the button.',
      );
    };

    stopMicRef.current = () => stop();
    setMicActive(true);
    setMicLabel('Cancel');
    setMicStatus('Allow the microphone to blow out the candles.');

    try {
      ctx = new AudioContext();
      const ready = ctx.resume().catch(() => {});
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: false,
          autoGainControl: false,
        },
        video: false,
      });
      if (closed) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      timer = window.setTimeout(() => stop(), 15000);
      await ready;
      if (closed) return;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const buf = new Float32Array(analyser.fftSize);
      let floor = 0.005;
      let above = 0;
      let meterReady = false;
      const begin = performance.now();

      setMeterVisible(true);
      setMicLabel('Stop mic');
      setMicStatus('Getting ready…');

      const sample = (t: number) => {
        if (closed) return;
        analyser.getFloatTimeDomainData(buf);
        let sum = 0;
        for (const v of buf) sum += v * v;
        const rms = Math.sqrt(sum / buf.length);
        if (t - begin < 650) {
          floor = 0.8 * floor + 0.2 * rms;
        } else {
          if (!meterReady) {
            meterReady = true;
            setMicStatus('Blow gently near the mic now.');
          }
          const threshold = computeMicThreshold(floor);
          setMicLevel(Math.min(1, rms / threshold));
          if (rms > threshold) {
            if (!above) above = t;
            if (t - above > 170) {
              stop();
              startBlow();
              return;
            }
          } else {
            above = 0;
          }
        }
        frame = requestAnimationFrame(sample);
      };

      frame = requestAnimationFrame(sample);
    } catch {
      if (!closed) {
        stop('Mic unavailable. Tap “Blow out the candles” to continue.');
      }
    }
  };

  const handleCakeClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (stageRef.current === 'lit') {
      startBlow();
    } else if (stageRef.current === 'out' && e.detail === 0) {
      finishCut();
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (
      stageRef.current !== 'out' ||
      activePointerRef.current !== null ||
      !e.isPrimary
    ) {
      return;
    }
    const guide = guideRef.current;
    if (!guide) return;
    const b = guide.getBoundingClientRect();
    if (!isWithinCutStart(e.clientX, e.clientY, b.left, b.top, b.width)) {
      resetCut();
      return;
    }
    activePointerRef.current = e.pointerId;
    cakeRef.current?.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerId !== activePointerRef.current) return;
    const guide = guideRef.current;
    if (!guide) return;
    const b = guide.getBoundingClientRect();
    if (!isWithinCutTrack(e.clientX, b.left, b.width)) {
      resetCut();
      return;
    }
    const fraction = computeCutFraction(e.clientY, b.top, b.height);
    setCutPercent(fraction * 100);
    if (shouldFinishCut(fraction)) {
      finishCut();
    }
  };

  const handlePointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    handlePointerMove(e);
    if (activePointerRef.current === e.pointerId) {
      resetCut();
    }
  };

  const handlePointerCancel = (e: PointerEvent<HTMLButtonElement>) => {
    if (activePointerRef.current === e.pointerId) {
      resetCut();
    }
  };

  const cakeClass =
    stage === 'blowing'
      ? 'blowing'
      : stage === 'out'
        ? 'blowing out'
        : stage === 'done'
          ? 'blowing out done'
          : '';

  const cakeTitle =
    stage === 'lit'
      ? 'Make a wish, Sir'
      : stage === 'blowing'
        ? 'Wish made, Sir!'
        : 'Time for the first slice';

  const cakeAriaLabel =
    stage === 'out'
      ? 'Drag down the dotted line to cut the cake'
      : stage === 'done'
        ? 'Cake cut in two'
        : 'Birthday cake';

  return (
    <section>
      <small>cake.py</small>
      <h2 id="cakeTitle">{cakeTitle}</h2>
      <button
        ref={cakeRef}
        type="button"
        id="dessert"
        className={cakeClass}
        disabled={stage === 'done'}
        aria-label={cakeAriaLabel}
        onClick={handleCakeClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onLostPointerCapture={handlePointerCancel}
      >
        <span className="half left">
          <i />
          <i />
        </span>
        <span className="half right">
          <i />
          <i />
        </span>
        <span
          ref={guideRef}
          id="guide"
          style={{ '--cut': `${cutPercent}%` } as CSSProperties}
        >
          <u />
        </span>
      </button>

      <div id="action">
        {stage === 'lit' && (
          <>
            <div className="row">
              <button type="button" id="blow" onClick={startBlow}>
                Blow out the candles
              </button>
              <button
                type="button"
                className="ghost"
                id="mic"
                onClick={handleMicClick}
              >
                {micLabel}
              </button>
            </div>
            <progress
              id="air"
              max={1}
              value={micLevel}
              hidden={!meterVisible}
            />
            <p id="micStatus">{micStatus}</p>
          </>
        )}
        {stage === 'blowing' && <p>May this one come true.</p>}
        {stage === 'out' && (
          <>
            <p id="cutHint">{cutHint}</p>
            <button
              type="button"
              id="autoCut"
              className="ghost"
              onClick={finishCut}
            >
              Cut for me
            </button>
          </>
        )}
        {stage === 'done' && (
          <>
            <p>The first slice is yours, Sir. No sharing this one!</p>
            <button type="button" onClick={() => onNavigate(11)}>
              Reveal the code portrait
            </button>
          </>
        )}
      </div>
    </section>
  );
}
