import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { Habit } from './types';

const CHANNEL = 'reminders';
const supported = Platform.OS === 'ios' || Platform.OS === 'android';

if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function ensurePermission(): Promise<boolean> {
  if (!supported) return false;
  if (Platform.OS === 'android') {
    // The channel must exist before Android 13+ will show the permission prompt.
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Habit reminders',
      // eslint-disable-next-line import/namespace -- re-exported via `export *`; the import plugin misses it
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** Replace every scheduled reminder with one daily notification per habit reminder time. */
export async function syncReminders(habits: Habit[], enabled: boolean): Promise<boolean> {
  if (!supported) return false;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!enabled) return true;
  if (!(await ensurePermission())) return false;

  for (const habit of habits) {
    for (const time of habit.reminders) {
      const [hour, minute] = time.split(':').map(Number);
      await Notifications.scheduleNotificationAsync({
        content: { title: habit.name, body: habit.message || `Time for: ${habit.name}` },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour,
          minute,
          channelId: CHANNEL,
        },
      });
    }
  }
  return true;
}

export async function sendTestReminder(): Promise<boolean> {
  if (!(await ensurePermission())) return false;
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Daily Walk', body: 'Reminders are working! 🎉' },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      channelId: CHANNEL,
    },
  });
  return true;
}

export const notificationsSupported = supported;
