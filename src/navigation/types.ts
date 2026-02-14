import type { TaskCard } from '../types';

export type RootStackParamList = {
  MainTabs: undefined;
  CreateCard: undefined;
  Countdown: { card: TaskCard };
};

export type MainTabParamList = {
  Home: undefined;
  Calendar: undefined;
  Settings: undefined;
};
