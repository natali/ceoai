'use client';

import { useState, useMemo, useRef, useEffect } from 'react';

export function useTooltip() {
  const [state, setState] = useState(null);
  return useMemo(
    () => ({
      state,
      show: (content, e) => setState({ content, x: e.clientX, y: e.clientY }),
      hide: () => setState(null),
    }),
    [state]
  );
}

export default function Tooltip({ state }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ left: -9999, top: -9999 });

  useEffect(() => {
    if (!state || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    let left = state.x + 14;
    let top = state.y - r.height - 12;
    if (left + r.width > window.innerWidth - 8) left = state.x - r.width - 14;
    if (top < 8) top = state.y + 18;
    setPos({ left, top });
  }, [state]);

  return (
    <div id="tip" ref={ref} style={{ opacity: state ? 1 : 0, left: pos.left, top: pos.top }}>
      {state?.content}
    </div>
  );
}

export const TipRow = ({ label, value, cls }) => (
  <div className="tr">
    <span>{label}</span>
    <b className={cls}>{value}</b>
  </div>
);
