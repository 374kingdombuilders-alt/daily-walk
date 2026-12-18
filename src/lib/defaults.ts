import type { AppData } from './types';

export const defaultData: AppData = {
  habits: [
    {
      id: 'water',
      name: 'Drink water',
      icon: 'cup-water',
      color: '#2a78d6',
      target: 8,
      unit: 'glasses',
      reminders: ['09:00', '11:00', '13:00', '15:00', '17:00', '19:00'],
      message: 'Hydration check: drink a glass of water 💧',
    },
    {
      id: 'exercise',
      name: 'Exercise',
      icon: 'dumbbell',
      color: '#eb6834',
      target: 1,
      unit: '',
      reminders: ['07:00'],
      message: 'Time to move! Even 20 minutes keeps you strong 💪',
    },
    {
      id: 'devotional',
      name: 'Devotional',
      icon: 'book-open-variant',
      color: '#1baf7a',
      target: 1,
      unit: '',
      reminders: ['06:00'],
      message: 'Spend a few quiet minutes in the Word today 📖',
    },
    {
      id: 'pray',
      name: 'Pray',
      icon: 'hands-pray',
      color: '#6250d6',
      target: 3,
      unit: 'times',
      reminders: ['06:30', '12:00', '21:00'],
      message: 'Pause and pray. He is listening 🙏',
    },
  ],
  logs: {},
  foods: {},
  settings: { calorieGoal: 2000, remindersOn: true },
};
