// 任务卡片：创建后不可修改，只可删除
export type CardIcon =
  | 'fitness'
  | 'book'
  | 'water'
  | 'meditation'
  | 'work'
  | 'heart'
  | 'sun'
  | 'moon'
  | 'coffee'
  | 'walk'
  | 'star'
  | 'check';

export type CardCategory =
  | 'health'    // 健康
  | 'study'     // 学习
  | 'work'     // 工作
  | 'habit'    // 习惯
  | 'other';   // 其他

export interface TaskCard {
  id: string;
  title: string;
  description: string;
  icon: CardIcon;
  category: CardCategory;
  countdownSeconds: number; // 倒计时秒数，创建时固定
  createdAt: number;
}

// 某天某卡片的执行记录（用于统计与日历）
export interface ExecutionLog {
  id: string;
  cardId: string;
  date: string; // YYYY-MM-DD
  completedAt: number;
}

// 每日必做 + 提醒时间
export interface MustDoReminder {
  cardId: string;
  reminderTime: string; // "HH:mm"
}

export interface NotificationSettings {
  mustDoCardIds: string[];
  reminderTime: string; // "HH:mm"
  reminderEnabled: boolean;
}

// 已安排的当日通知 ID，用于任务完成后取消后续提醒
export interface ScheduledNotificationIds {
  date: string; // YYYY-MM-DD
  cardId: string;
  ids: string[];
}
