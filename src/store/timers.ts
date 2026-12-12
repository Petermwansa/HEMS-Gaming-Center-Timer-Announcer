import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { uid } from '@/lib/format';
import { cancelTimerAlarm, ensureNotificationPermission, scheduleTimerAlarm } from '@/lib/notifications';

export type TimerStatus = 'running' | 'paused' | 'finished';

export interface Timer {
  id: string;
  label: string;
  /** Length of the current paid session (grows when you add time). */
  durationMs: number;
  status: TimerStatus;
  /** When it will end (only while running). */
  endAt: number | null;
  /** Time left (kept up to date while paused). */
  remainingMs: number;
  startedAt: number;
}

export interface Recent {
  id: string;
  label: string;
  durationMs: number;
  usedAt: number;
}

interface TimersState {
  timers: Timer[];
  recents: Recent[];
  hydrated: boolean;
  startTimer: (durationMs: number, label: string) => string;
  pauseTimer: (id: string) => void;
  resumeTimer: (id: string) => void;
  removeTimer: (id: string) => void;
  finishTimer: (id: string) => void;
  addTime: (id: string, ms: number) => void;
  renameTimer: (id: string, label: string) => void;
  removeRecent: (id: string) => void;
}

const MAX_RECENTS = 20;

export const remainingOf = (t: Timer, now: number) =>
  t.status === 'running' && t.endAt ? Math.max(0, t.endAt - now) : t.status === 'finished' ? 0 : t.remainingMs;

export const useTimers = create<TimersState>()(
  persist(
    (set, get) => ({
      timers: [],
      recents: [],
      hydrated: false,

      startTimer: (durationMs, rawLabel) => {
        const label = rawLabel.trim();
        const now = Date.now();
        const id = uid();
        const timer: Timer = {
          id,
          label,
          durationMs,
          status: 'running',
          endAt: now + durationMs,
          remainingMs: durationMs,
          startedAt: now,
        };
        // Same duration + name moves to the top of Recents (like iOS).
        const recents = [
          { id: uid(), label, durationMs, usedAt: now },
          ...get().recents.filter((r) => !(r.durationMs === durationMs && r.label === label)),
        ].slice(0, MAX_RECENTS);
        set({ timers: [timer, ...get().timers], recents });

        ensureNotificationPermission().then(() => scheduleTimerAlarm(id, label, timer.endAt!));
        return id;
      },

      pauseTimer: (id) => {
        const now = Date.now();
        set({
          timers: get().timers.map((t) =>
            t.id === id && t.status === 'running'
              ? { ...t, status: 'paused', remainingMs: Math.max(0, (t.endAt ?? now) - now), endAt: null }
              : t,
          ),
        });
        cancelTimerAlarm(id);
      },

      resumeTimer: (id) => {
        const t = get().timers.find((x) => x.id === id);
        if (!t || t.status !== 'paused') return;
        const endAt = Date.now() + t.remainingMs;
        set({ timers: get().timers.map((x) => (x.id === id ? { ...x, status: 'running', endAt } : x)) });
        scheduleTimerAlarm(id, t.label, endAt);
      },

      removeTimer: (id) => {
        set({ timers: get().timers.filter((t) => t.id !== id) });
        cancelTimerAlarm(id);
      },

      finishTimer: (id) => {
        set({
          timers: get().timers.map((t) =>
            t.id === id ? { ...t, status: 'finished', endAt: null, remainingMs: 0 } : t,
          ),
        });
      },

      addTime: (id, ms) => {
        const now = Date.now();
        let updated: Timer | undefined;
        set({
          timers: get().timers.map((t) => {
            if (t.id !== id) return t;
            if (t.status === 'running') updated = { ...t, durationMs: t.durationMs + ms, endAt: (t.endAt ?? now) + ms };
            else if (t.status === 'paused') updated = { ...t, durationMs: t.durationMs + ms, remainingMs: t.remainingMs + ms };
            // A finished session restarts as a fresh paid block.
            else updated = { ...t, status: 'running', durationMs: ms, endAt: now + ms, remainingMs: ms, startedAt: now };
            return updated;
          }),
        });
        cancelTimerAlarm(id).then(() => {
          if (updated?.status === 'running' && updated.endAt) scheduleTimerAlarm(id, updated.label, updated.endAt);
        });
      },

      renameTimer: (id, label) => {
        const t = get().timers.find((x) => x.id === id);
        set({ timers: get().timers.map((x) => (x.id === id ? { ...x, label } : x)) });
        if (t?.status === 'running' && t.endAt) {
          cancelTimerAlarm(id).then(() => scheduleTimerAlarm(id, label.trim(), t.endAt!));
        }
      },

      removeRecent: (id) => set({ recents: get().recents.filter((r) => r.id !== id) }),
    }),
    {
      name: 'hems-timers',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ timers: s.timers, recents: s.recents }),
      onRehydrateStorage: () => () => useTimers.setState({ hydrated: true }),
    },
  ),
);