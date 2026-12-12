const pad = (n: number) => String(n).padStart(2, '0');

/** 21:00, 8:05, 1:30:00 — the big countdown digits. */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/** "1 hr 30 min", "21 min", "45 sec" — the small caption. */
export function formatDuration(ms: number): string {
  const total = Math.round(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const parts: string[] = [];
  if (h) parts.push(`${h} hr`);
  if (m) parts.push(`${m} min`);
  if (s) parts.push(`${s} sec`);
  return parts.join(' ') || '0 sec';
}

/** Wall-clock time the timer ends, e.g. "12:02". */
export function formatEndTime(timestamp: number): string {
  const d = new Date(timestamp);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const toMs = (h: number, m: number, s: number) => ((h * 60 + m) * 60 + s) * 1000;

export function fromMs(ms: number) {
  const total = Math.round(ms / 1000);
  return { h: Math.floor(total / 3600), m: Math.floor((total % 3600) / 60), s: total % 60 };
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);