let lastFlash = -1000;
let sharedAudioContext: AudioContext | null = null;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function burst(
  x = window.innerWidth / 2,
  y = window.innerHeight / 2,
  n = 80,
): void {
  if (prefersReducedMotion()) return;
  const palette = ['#ffcd4f', '#72afff', '#fff', '#5795ff'];
  for (let j = 0; j < n; j++) {
    const el = document.createElement('div');
    el.className = 'spark';
    el.style.top = `${y}px`;
    el.style.left = `${x}px`;
    el.style.setProperty('--x', `${(Math.random() - 0.5) * window.innerWidth}px`);
    el.style.setProperty('--y', `${(Math.random() - 0.5) * window.innerHeight}px`);
    el.style.background = palette[j % 4];
    document.body.append(el);
    window.setTimeout(() => el.remove(), 1500);
  }
}

export function flash(x: number, y: number, tint: string): void {
  if (prefersReducedMotion() || performance.now() - lastFlash < 900) return;
  const fx = document.getElementById('fx');
  if (!fx) return;
  lastFlash = performance.now();
  const a = document.createElement('div');
  a.className = 'glint';
  a.style.background = `radial-gradient(circle at ${x}px ${y}px, ${tint}90, transparent 54%)`;
  fx.append(a);
  window.setTimeout(() => a.remove(), 1300);
}

export function salute(x: number, y: number, index: number): void {
  if (prefersReducedMotion()) return;
  const fx = document.getElementById('fx');
  if (!fx) return;
  const colors = ['#ffd978', '#74ccff', '#a697ff', '#ffb983'];
  const color = colors[index % 4];
  flash(x, y, color);
  const star = document.createElement('div');
  star.className = 'flare';
  star.style.left = `${x}px`;
  star.style.top = `${y}px`;
  star.style.color = color;
  for (let i = 0; i < 24; i++) {
    const ray = document.createElement('span');
    const angle = (i * Math.PI) / 12;
    const d = (i % 2 ? 0.5 : 1) * Math.min(165, window.innerWidth * 0.26);
    ray.style.setProperty('--dx', `${d * Math.cos(angle)}px`);
    ray.style.setProperty('--dy', `${d * Math.sin(angle)}px`);
    ray.style.setProperty('--angle', `${angle}rad`);
    star.append(ray);
  }
  fx.append(star);
  window.setTimeout(() => star.remove(), 1150);
}

export function puff(muted: boolean, songPaused: boolean): void {
  if (muted || songPaused || typeof window === 'undefined' || !window.AudioContext) {
    return;
  }
  try {
    sharedAudioContext = sharedAudioContext ?? new AudioContext();
    const ac = sharedAudioContext;
    const size = Math.round(ac.sampleRate * 0.092);
    const buffer = ac.createBuffer(1, size, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < size; i++) {
      data[i] = (Math.random() - 0.5) * 0.46 * Math.pow(1 - i / size, 5);
    }
    const src = ac.createBufferSource();
    const filter = ac.createBiquadFilter();
    src.buffer = buffer;
    filter.frequency.value = 1450;
    src.connect(filter).connect(ac.destination);
    src.start();
  } catch {
    // Audio playback may be restricted by browser policy.
  }
}

export function clearVisualLayers(): void {
  document.getElementById('rain')?.replaceChildren();
  document.getElementById('fx')?.replaceChildren();
}
