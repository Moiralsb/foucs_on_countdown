import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { TaskCard, NotificationSettings } from './types';
import * as storage from './storage';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function getTodayDateKey() {
  return new Date().toISOString().slice(0, 10);
}

export async function requestPermissions() {
  const { status } = await Notifications.requestPermissionsAsync();
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: '任务提醒',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  return status === 'granted';
}

// 为当日必做任务安排 3 次提醒：设定时间、+30min、+60min
export async function scheduleMustDoNotifications(
  cards: TaskCard[],
  settings: NotificationSettings
) {
  if (!settings.reminderEnabled || settings.mustDoCardIds.length === 0) return;
  const [h, m] = settings.reminderTime.split(':').map(Number);
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const day = today.getDate();
  const dateKey = getTodayDateKey();

  const existing = await storage.getScheduledNotificationIds();
  let list = existing.filter((e) => e.date !== dateKey);

  for (const cardId of settings.mustDoCardIds) {
    const card = cards.find((c) => c.id === cardId);
    if (!card) continue;

    const title = card.title;
    const body = `别忘了完成：${title}`;
    const ids: string[] = [];

    for (let offset = 0; offset <= 2; offset++) {
      const notifDate = new Date(year, month, day, h, m + offset * 30, 0);
      if (notifDate.getTime() <= Date.now()) continue;
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: offset === 0 ? '每日任务提醒' : '再次提醒',
          body,
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: notifDate,
        },
      });
      ids.push(id);
    }

    if (ids.length > 0) {
      list.push({ date: dateKey, cardId, ids });
    }
  }
  await storage.saveScheduledNotificationIds(list);
}

export async function cancelScheduledForCard(cardId: string) {
  const dateKey = getTodayDateKey();
  const list = await storage.getScheduledNotificationIds();
  const toCancel = list.filter((e) => e.date === dateKey && e.cardId === cardId);
  for (const item of toCancel) {
    for (const id of item.ids) {
      await Notifications.cancelScheduledNotificationAsync(id);
    }
  }
  const next = list.filter((e) => !(e.date === dateKey && e.cardId === cardId));
  await storage.saveScheduledNotificationIds(next);
}
