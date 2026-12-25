import { useCallback, useEffect, useRef, useState } from 'react';
import { CakeScene } from './components/CakeScene';
import { FinaleScene } from './components/FinaleScene';
import { MusicIcon, PythonLogo } from './components/Icons';
import { PortraitScene } from './components/PortraitScene';
import {
  BalloonsScene,
  DebugScene,
  IntroScene,
  LetterScene,
  LightsScene,
  MedalScene,
  PinScene,
  WishesScene,
} from './components/SceneViews';
import { SkyBackground } from './components/SkyBackground';
import { SmileArtScene } from './components/SmileArtScene';
import {
  AUDIO_BED_START,
  AUDIO_CLOSING,
  applyPinKey,
  computeLoopedTime,
  getLyricsState,
  getPreviousScene,
  getTargetVolume,
  shouldShowLights,
  type SceneId,
} from './utils/birthdayLogic';
import { clearVisualLayers, flash } from './utils/effects';

export default function App() {
  const [scene, setScene] = useState<SceneId>(0);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const [songPaused, setSongPaused] = useState(true);
  const [songEnded, setSongEnded] = useState(false);
  const [lyrics, setLyrics] = useState({ show: false, second: false });
  const [musicLabelOverride, setMusicLabelOverride] = useState<string | null>(
    null,
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mutedRef = useRef(false);
  const closingModeRef = useRef(false);
  const stepRef = useRef<SceneId>(0);
  const fadeFrameRef = useRef(0);

  stepRef.current = scene;

  const fadeTo = useCallback(
    (level: number, duration: number, then?: () => void) => {
      const song = audioRef.current;
      if (!song) return;
      cancelAnimationFrame(fadeFrameRef.current);
      const from = song.volume;
      const begin = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - begin) / duration));
        song.volume = Math.max(
          0,
          Math.min(1, from + (level - from) * t * t * (3 - 2 * t)),
        );
        if (t < 1) {
          fadeFrameRef.current = requestAnimationFrame(tick);
        } else if (then) {
          then();
        }
      };
      fadeFrameRef.current = requestAnimationFrame(tick);
    },
    [],
  );

  const playSong = useCallback(() => {
    const song = audioRef.current;
    if (!song) return;
    if (song.ended) {
      song.currentTime = closingModeRef.current ? AUDIO_CLOSING : 0;
    }
    setMusicLabelOverride(null);
    song.play().catch(() => {
      setMusicLabelOverride('Play music');
    });
  }, []);

  const scoreScene = useCallback(
    (nextScene: SceneId) => {
      const song = audioRef.current;
      const wasClosing = closingModeRef.current;
      closingModeRef.current = nextScene === 8;
      if (!song) return;

      if (nextScene === 0) {
        cancelAnimationFrame(fadeFrameRef.current);
        song.pause();
        song.currentTime = 0;
        song.volume = 0.62;
        return;
      }

      if (closingModeRef.current || wasClosing) {
        const jump = () => {
          if (stepRef.current !== nextScene) return;
          song.currentTime = closingModeRef.current
            ? AUDIO_CLOSING
            : AUDIO_BED_START;
          fadeTo(closingModeRef.current ? 0.67 : 0.37, 350);
        };
        if (song.paused) {
          cancelAnimationFrame(fadeFrameRef.current);
          jump();
        } else {
          fadeTo(0, 240, jump);
        }
        return;
      }

      fadeTo(getTargetVolume(nextScene), 600);
    },
    [fadeTo],
  );

  const go = useCallback(
    (next: SceneId) => {
      clearVisualLayers();
      stepRef.current = next;
      setScene(next);
      setPin('');
      setPinError(false);
      document.body.dataset.scene = String(next);
      window.scrollTo(0, 0);
      scoreScene(next);

      if (next === 1 && !mutedRef.current) {
        playSong();
      }
      if (next === 2 || next === 6) {
        flash(window.innerWidth / 2, window.innerHeight * 0.45, '#ffc85f');
      }
    },
    [playSong, scoreScene],
  );

  const handlePinKey = useCallback(
    (key: string) => {
      if (stepRef.current !== 1) return;
      setPin((prev) => {
        const result = applyPinKey(prev, key);
        if (result.unlocked) {
          window.setTimeout(() => go(9), 0);
          return '';
        }
        setPinError(result.error);
        return result.pin;
      });
    },
    [go],
  );

  useEffect(() => {
    document.body.dataset.scene = '0';
    if (audioRef.current) {
      audioRef.current.volume = 0.52;
    }
    return () => {
      cancelAnimationFrame(fadeFrameRef.current);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (stepRef.current !== 1) return;
      const mapped = e.key === 'Backspace' ? '⌫' : e.key;
      if (mapped === '⌫' || /^\d$/.test(mapped)) {
        handlePinKey(mapped);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePinKey]);

  useEffect(() => {
    const song = audioRef.current;
    if (!song) return;

    const syncSound = () => {
      setSongPaused(song.paused);
      setSongEnded(song.ended);
      if (!song.paused) {
        setMusicLabelOverride(null);
      }
    };

    const repeatPiano = () => {
      const looped = computeLoopedTime(
        song.currentTime,
        closingModeRef.current,
        song.seeking,
      );
      if (looped !== null) {
        song.currentTime = looped;
      }
    };

    const syncWords = () => {
      setLyrics(getLyricsState(song.currentTime, song.paused));
    };

    song.addEventListener('timeupdate', repeatPiano);
    song.addEventListener('timeupdate', syncWords);
    song.addEventListener('play', syncSound);
    song.addEventListener('playing', syncWords);
    song.addEventListener('pause', syncSound);
    song.addEventListener('pause', syncWords);
    song.addEventListener('seeking', syncWords);
    song.addEventListener('ended', syncSound);
    song.addEventListener('ended', syncWords);

    return () => {
      song.removeEventListener('timeupdate', repeatPiano);
      song.removeEventListener('timeupdate', syncWords);
      song.removeEventListener('play', syncSound);
      song.removeEventListener('playing', syncWords);
      song.removeEventListener('pause', syncSound);
      song.removeEventListener('pause', syncWords);
      song.removeEventListener('seeking', syncWords);
      song.removeEventListener('ended', syncSound);
      song.removeEventListener('ended', syncWords);
    };
  }, []);

  const handleToggleMusic = () => {
    const song = audioRef.current;
    if (!song) return;
    mutedRef.current = !song.paused;
    if (mutedRef.current) {
      song.pause();
    } else {
      playSong();
    }
  };

  const musicText =
    musicLabelOverride ??
    (songEnded ? 'Replay wish' : songPaused ? 'Music off' : 'Music on');

  return (
    <>
      <header>
        <span>
          <PythonLogo />
          birthday.py
        </span>
        <div className="row controls">
          <button
            type="button"
            className="ghost"
            id="back"
            aria-label="Previous page"
            hidden={scene === 0}
            onClick={() => go(getPreviousScene(scene))}
          >
            ‹
          </button>
          <button
            type="button"
            id="music"
            className="ghost"
            aria-label="Toggle music"
            onClick={handleToggleMusic}
          >
            <MusicIcon paused={songPaused} />
            {musicText}
          </button>
        </div>
      </header>

      <SkyBackground />

      <audio
        ref={audioRef}
        preload="none"
        id="song"
        src="/assets/for-sir.m4a"
      />

      <div aria-hidden="true" id="lights">
        {shouldShowLights(scene) &&
          Array.from({ length: 14 }, (_, i) => <span key={i} />)}
      </div>

      <div id="fx" aria-hidden="true" />
      <div id="rain" aria-hidden="true" />

      <main aria-live="polite">
        {scene === 0 && <IntroScene onNavigate={go} />}
        {scene === 1 && (
          <PinScene pin={pin} error={pinError} onKey={handlePinKey} />
        )}
        {scene === 9 && <LightsScene onNavigate={go} />}
        {scene === 2 && <PortraitScene onNavigate={go} />}
        {scene === 3 && (
          <BalloonsScene
            onNavigate={go}
            muted={mutedRef.current}
            songPaused={songPaused}
          />
        )}
        {scene === 10 && <DebugScene onNavigate={go} />}
        {scene === 4 && <WishesScene onNavigate={go} />}
        {scene === 5 && <CakeScene onNavigate={go} />}
        {scene === 11 && <SmileArtScene onNavigate={go} />}
        {scene === 6 && <MedalScene onNavigate={go} />}
        {scene === 7 && <LetterScene onNavigate={go} lyrics={lyrics} />}
        {scene === 8 && <FinaleScene onNavigate={go} />}
      </main>

      <footer>PW Institute of Innovation</footer>
    </>
  );
}
