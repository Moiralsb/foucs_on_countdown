import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { TaskCard, ExecutionLog, NotificationSettings } from '../types';
import * as storage from '../storage';
import { scheduleMustDoNotifications, cancelScheduledForCard } from '../notifications';

type CardsContextValue = {
  cards: TaskCard[];
  logs: ExecutionLog[];
  notificationSettings: NotificationSettings;
  loading: boolean;
  addCard: (card: Omit<TaskCard, 'id' | 'createdAt'>) => Promise<void>;
  deleteCard: (id: string) => Promise<void>;
  addExecution: (cardId: string) => Promise<void>;
  getExecutionCountByDate: (date: string) => Record<string, number>;
  getExecutionCountForCard: (cardId: string, date: string) => number;
  setNotificationSettings: (s: NotificationSettings) => Promise<void>;
  refresh: () => Promise<void>;
};

const CardsContext = createContext<CardsContextValue | null>(null);

export function CardsProvider({ children }: { children: React.ReactNode }) {
  const [cards, setCards] = useState<TaskCard[]>([]);
  const [logs, setLogs] = useState<ExecutionLog[]>([]);
  const [notificationSettings, setNotificationSettingsState] = useState<NotificationSettings>({
    mustDoCardIds: [],
    reminderTime: '09:00',
    reminderEnabled: false,
  });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const [c, l, n] = await Promise.all([
      storage.getCards(),
      storage.getExecutionLogs(),
      storage.getNotificationSettings(),
    ]);
    setCards(c);
    setLogs(l);
    setNotificationSettingsState(n);
    setLoading(false);
    if (n.reminderEnabled && n.mustDoCardIds.length > 0) {
      scheduleMustDoNotifications(c, n);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addCard = useCallback(async (card: Omit<TaskCard, 'id' | 'createdAt'>) => {
    const newCard: TaskCard = {
      ...card,
      id: `card_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      createdAt: Date.now(),
    };
    const next = [newCard, ...cards];
    setCards(next);
    await storage.saveCards(next);
  }, [cards]);

  const deleteCard = useCallback(async (id: string) => {
    const next = cards.filter((c) => c.id !== id);
    setCards(next);
    await storage.saveCards(next);
    await cancelScheduledForCard(id);
  }, [cards]);

  const addExecution = useCallback(async (cardId: string) => {
    const date = new Date().toISOString().slice(0, 10);
    const newLog: ExecutionLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      cardId,
      date,
      completedAt: Date.now(),
    };
    const nextLogs = [newLog, ...logs];
    setLogs(nextLogs);
    await storage.saveExecutionLogs(nextLogs);
    await cancelScheduledForCard(cardId);
  }, [logs]);

  const getExecutionCountByDate = useCallback((date: string) => {
    const byCard: Record<string, number> = {};
    logs.filter((l) => l.date === date).forEach((l) => {
      byCard[l.cardId] = (byCard[l.cardId] ?? 0) + 1;
    });
    return byCard;
  }, [logs]);

  const getExecutionCountForCard = useCallback((cardId: string, date: string) => {
    return logs.filter((l) => l.cardId === cardId && l.date === date).length;
  }, [logs]);

  const setNotificationSettings = useCallback(async (s: NotificationSettings) => {
    setNotificationSettingsState(s);
    await storage.saveNotificationSettings(s);
    if (s.reminderEnabled && s.mustDoCardIds.length > 0) {
      scheduleMustDoNotifications(cards, s);
    }
  }, [cards]);

  const value = useMemo<CardsContextValue>(
    () => ({
      cards,
      logs,
      notificationSettings,
      loading,
      addCard,
      deleteCard,
      addExecution,
      getExecutionCountByDate,
      getExecutionCountForCard,
      setNotificationSettings,
      refresh,
    }),
    [
      cards,
      logs,
      notificationSettings,
      loading,
      addCard,
      deleteCard,
      addExecution,
      getExecutionCountByDate,
      getExecutionCountForCard,
      setNotificationSettings,
      refresh,
    ]
  );

  return <CardsContext.Provider value={value}>{children}</CardsContext.Provider>;
}

export function useCards() {
  const ctx = useContext(CardsContext);
  if (!ctx) throw new Error('useCards must be used within CardsProvider');
  return ctx;
}
