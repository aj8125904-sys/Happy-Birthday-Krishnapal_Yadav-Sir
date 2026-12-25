export function PythonLogo() {
  return (
    <svg
      style={{ width: 36, height: 36, stroke: 'none' }}
      viewBox="0 0 36 36"
      aria-hidden="true"
    >
      <path
        id="snake"
        fill="#519aff"
        d="M17 1 Q8 1 8 6V10H18V12H5Q0 12 1 20Q1 27 7 27V23Q7 17 13 17H22Q27 17 27 12V6Q27 1 17 1"
      />
      <use
        href="#snake"
        style={{ filter: 'brightness(2) sepia(1) saturate(7)' }}
        transform="rotate(180 18 18)"
      />
      <circle cx="13" cy="6" r="1.6" fill="white" />
      <circle cx="23" cy="30" r="1.6" fill="white" />
    </svg>
  );
}

export function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 15v2" />
    </svg>
  );
}

export function MusicIcon({ paused }: { paused: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={
          paused
            ? 'M3 10h4l5-5v14l-5-5H3z M16 10l5 5m0-5-5 5'
            : 'M3 10h4l5-5v14l-5-5H3z M16 9q3 3 0 6 M19 6q6 6 0 12'
        }
      />
    </svg>
  );
}
