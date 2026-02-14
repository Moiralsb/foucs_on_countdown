import AsyncStorage from '@react-native-async-storage/async-storage';
import type { TaskCard, ExecutionLog, NotificationSettings, ScheduledNotificationIds } from './types';

const KEYS = {
  CARDS: '@task_cards',
  EXECUTION_LOGS: '@execution_logs',
  NOTIFICATION_SETTINGS: '@notification_settings',
  SCHEDULED_IDS: '@scheduled_notification_ids',
};

export async function getCards(): Promise<TaskCard[]> {
  const raw = await AsyncStorage.getItem(KEYS.CARDS);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function saveCards(cards: TaskCard[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.CARDS, JSON.stringify(cards));
}

export async function getExecutionLogs(): Promise<ExecutionLog[]> {
  const raw = await AsyncStorage.getItem(KEYS.EXECUTION_LOGS);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function saveExecutionLogs(logs: ExecutionLog[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.EXECUTION_LOGS, JSON.stringify(logs));
}

export async function getNotificationSettings(): Promise<NotificationSettings> {
  const raw = await AsyncStorage.getItem(KEYS.NOTIFICATION_SETTINGS);
  if (!raw)
    return { mustDoCardIds: [], reminderTime: '09:00', reminderEnabled: false };
  try {
    return JSON.parse(raw);
  } catch {
    return { mustDoCardIds: [], reminderTime: '09:00', reminderEnabled: false };
  }
}

export async function saveNotificationSettings(s: NotificationSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.NOTIFICATION_SETTINGS, JSON.stringify(s));
}

export async function getScheduledNotificationIds(): Promise<ScheduledNotificationIds[]> {
  const raw = await AsyncStorage.getItem(KEYS.SCHEDULED_IDS);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function saveScheduledNotificationIds(list: ScheduledNotificationIds[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.SCHEDULED_IDS, JSON.stringify(list));
}
