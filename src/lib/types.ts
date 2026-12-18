export type Habit = {
  id: string;
  name: string;
  icon: string; // MaterialCommunityIcons name
  color: string;
  target: number; // 1 = simple check-off, >1 = counted (e.g. 8 glasses)
  unit: string; // label for counted habits, e.g. "glasses"
  reminders: string[]; // "HH:MM", 24h
  message: string; // reminder notification body
};

export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type FoodEntry = {
  id: string;
  name: string;
  calories: number; // per serving
  servings: number;
  meal: Meal;
};

export type Settings = {
  calorieGoal: number;
  remindersOn: boolean;
};

export type AppData = {
  habits: Habit[];
  logs: Record<string, Record<string, number>>; // dateKey -> habitId -> count
  foods: Record<string, FoodEntry[]>; // dateKey -> entries
  settings: Settings;
};
