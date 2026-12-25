import { useMemo } from 'react';

interface StarSpec {
  id: number;
  glyph: string;
  top: string;
  left: string;
  fontSize: string;
  animationDelay: string;
  color: string;
}

export function SkyBackground() {
  const stars = useMemo<StarSpec[]>(() => {
    const items: StarSpec[] = [];
    for (let j = 0; j < 145; j++) {
      items.push({
        id: j,
        glyph: j % 12 ? '·' : '✦',
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        fontSize: `${9 + Math.random() * 14}px`,
        animationDelay: `-${Math.random() * 5}s`,
        color: j % 3 ? '#ffda84' : '#8fbfff',
      });
    }
    return items;
  }, []);

  return (
    <div id="sky" aria-hidden="true">
      {stars.map((s) => (
        <i
          key={s.id}
          style={{
            top: s.top,
            left: s.left,
            fontSize: s.fontSize,
            animationDelay: s.animationDelay,
            color: s.color,
          }}
        >
          {s.glyph}
        </i>
      ))}
    </div>
  );
}
