/* eslint-disable import/namespace -- enums exist (verified by tsc); the import plugin can't see them */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * Backup alarm: if the app is in the background or the phone is locked when a
 * session ends, the system notification still rings with our arcade chime.
 * Note: Android notification channels can't change sound after creation —
 * bump the id (v2, v3…) if you change alarm.wav.
 */
export const CHANNEL_ID = 'session-alarms-v1';
const enabled = Platform.OS !== 'web';

export async function setupNotifications() {
  if (!enabled) return;
  // While the app is open the in-app alarm (voice) takes over, so stay silent.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: false,
      shouldShowList: false,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Session alarms',
      description: 'Rings when a paid gaming session is over',
      importance: Notifications.AndroidImportance.MAX,
      sound: 'alarm.wav',
      vibrationPattern: [0, 400, 200, 400, 200, 400],
      lightColor: '#39FF88',
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });
  }
}

export async function ensureNotificationPermission(): Promise<boolean> {
  if (!enabled) return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

export async function scheduleTimerAlarm(id: string, label: string, endAt: number) {
  if (!enabled || endAt <= Date.now()) return;
  try {
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: {
        title: `⏰ ${label || 'Session'} kapwa!`,
        body: 'Gaming session time is up. Tap to stop the alarm.',
        sound: 'alarm.wav',
        priority: Notifications.AndroidNotificationPriority.MAX,
        data: { timerId: id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: endAt,
        channelId: CHANNEL_ID,
      },
    });
  } catch (e) {
    console.warn('Could not schedule alarm notification', e);
  }
}

export async function cancelTimerAlarm(id: string) {
  if (!enabled) return;
  await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
  await Notifications.dismissNotificationAsync(id).catch(() => {});
}