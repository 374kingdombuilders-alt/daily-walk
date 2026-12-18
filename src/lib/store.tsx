import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { defaultData } from './defaults';
import { addDays, todayKey } from './dates';
import { notificationsSupported, syncReminders } from './notifications';
import type { AppData, FoodEntry, Habit, Settings } from './types';

const STORAGE_KEY = 'daily-walk/v1';

type Store = {
  data: AppData;
  ready: boolean;
  selectedDate: string;
  setSelectedDate: (key: string) => void;
  remindersBlocked: boolean;
  setCount: (date: string, habitId: string, count: number) => void;
  saveHabit: (habit: Habit) => void;
  deleteHabit: (id: string) => void;
  addFood: (date: string, entry: Omit<FoodEntry, 'id'>) => void;
  removeFood: (date: string, id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
};

const StoreContext = createContext<Store | null>(null);

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(defaultData);
  const [ready, setReady] = useState(false);
  const [selectedDate, setSelectedDate] = useState(todayKey());
  const [remindersBlocked, setRemindersBlocked] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setData({ ...defaultData, ...JSON.parse(raw) });
      })
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data, ready]);

  // Reschedule notifications only when reminder-related data changes, not on every log tap.
  const reminderSignature = JSON.stringify([
    data.settings.remindersOn,
    data.habits.map((h) => [h.name, h.message, h.reminders]),
  ]);
  const lastSignature = useRef('');
  useEffect(() => {
    if (!ready || reminderSignature === lastSignature.current) return;
    lastSignature.current = reminderSignature;
    syncReminders(data.habits, data.settings.remindersOn)
      .then((ok) => setRemindersBlocked(notificationsSupported && data.settings.remindersOn && !ok))
      .catch(() => setRemindersBlocked(notificationsSupported));
  }, [ready, reminderSignature, data.habits, data.settings.remindersOn]);

  const store = useMemo<Store>(
    () => ({
      data,
      ready,
      selectedDate,
      setSelectedDate,
      remindersBlocked,
      setCount: (date, habitId, count) =>
        setData((d) => ({
          ...d,
          logs: { ...d.logs, [date]: { ...d.logs[date], [habitId]: Math.max(0, count) } },
        })),
      saveHabit: (habit) =>
        setData((d) => {
          const exists = d.habits.some((h) => h.id === habit.id);
          return {
            ...d,
            habits: exists ? d.habits.map((h) => (h.id === habit.id ? habit : h)) : [...d.habits, habit],
          };
        }),
      deleteHabit: (id) => setData((d) => ({ ...d, habits: d.habits.filter((h) => h.id !== id) })),
      addFood: (date, entry) =>
        setData((d) => ({
          ...d,
          foods: { ...d.foods, [date]: [...(d.foods[date] ?? []), { ...entry, id: newId() }] },
        })),
      removeFood: (date, id) =>
        setData((d) => ({
          ...d,
          foods: { ...d.foods, [date]: (d.foods[date] ?? []).filter((f) => f.id !== id) },
        })),
      updateSettings: (patch) => setData((d) => ({ ...d, settings: { ...d.settings, ...patch } })),
    }),
    [data, ready, selectedDate, remindersBlocked],
  );

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}

export function caloriesFor(entries: FoodEntry[] | undefined): number {
  return Math.round((entries ?? []).reduce((sum, f) => sum + f.calories * f.servings, 0));
}

/** Consecutive days the habit hit its target, ending today (or yesterday if today isn't done yet). */
export function streak(data: AppData, habit: Habit): number {
  let day = todayKey();
  if ((data.logs[day]?.[habit.id] ?? 0) < habit.target) day = addDays(day, -1);
  let count = 0;
  while ((data.logs[day]?.[habit.id] ?? 0) >= habit.target) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}

/** Recently logged foods, newest first, de-duplicated by name. */
export function recentFoods(data: AppData, limit = 12): FoodEntry[] {
  const seen = new Set<string>();
  const out: FoodEntry[] = [];
  const days = Object.keys(data.foods).sort().reverse();
  for (const day of days) {
    for (const f of [...data.foods[day]].reverse()) {
      const key = f.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(f);
      if (out.length >= limit) return out;
    }
  }
  return out;
}
