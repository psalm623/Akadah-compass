import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { AdmissionEvent } from '@/types';

const KEY = 'compass.reminders'; // { [eventId]: notificationId[] }

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

async function ensurePermission() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('deadlines', { name: 'Admission deadlines', importance: Notifications.AndroidImportance.HIGH });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

export async function getReminders(): Promise<Record<string, string[]>> {
  return JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}');
}

/** Schedule reminders 7 days and 1 day before the event (9am local), skipping times already past. */
export async function enableReminder(event: AdmissionEvent) {
  if (!(await ensurePermission())) throw new Error('Notifications are turned off. Enable them in your phone settings.');
  const ids: string[] = [];
  for (const daysBefore of [7, 1]) {
    const at = new Date(`${event.date}T09:00:00`);
    at.setDate(at.getDate() - daysBefore);
    if (at.getTime() <= Date.now()) continue;
    ids.push(await Notifications.scheduleNotificationAsync({
      content: { title: daysBefore === 1 ? 'Tomorrow: ' + event.title : 'In 1 week: ' + event.title, body: event.description ?? 'Tap to see details.' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: 'deadlines' },
    }));
  }
  const all = await getReminders();
  all[event.id] = ids;
  await AsyncStorage.setItem(KEY, JSON.stringify(all));
  return ids.length;
}

export async function disableReminder(eventId: number) {
  const all = await getReminders();
  await Promise.all((all[eventId] ?? []).map((id) => Notifications.cancelScheduledNotificationAsync(id)));
  delete all[eventId];
  await AsyncStorage.setItem(KEY, JSON.stringify(all));
}

/** Cancel all reminders and remove app data stored on this device (used on account deletion). */
export async function clearLocalData() {
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
  const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith('compass.'));
  await AsyncStorage.multiRemove(keys);
}
