import type { CardIcon, CardCategory } from '../types';

export const CARD_ICONS: { value: CardIcon; label: string }[] = [
  { value: 'fitness', label: '健身' },
  { value: 'book', label: '阅读' },
  { value: 'water', label: '喝水' },
  { value: 'meditation', label: '冥想' },
  { value: 'work', label: '工作' },
  { value: 'heart', label: '爱心' },
  { value: 'sun', label: '日出' },
  { value: 'moon', label: '睡眠' },
  { value: 'coffee', label: '咖啡' },
  { value: 'walk', label: '散步' },
  { value: 'star', label: '星标' },
  { value: 'check', label: '完成' },
];

export const CATEGORIES: { value: CardCategory; label: string }[] = [
  { value: 'health', label: '健康' },
  { value: 'study', label: '学习' },
  { value: 'work', label: '工作' },
  { value: 'habit', label: '习惯' },
  { value: 'other', label: '其他' },
];

// 图标对应的 emoji，用于列表展示（不依赖 vector-icons 也可用）
export const ICON_EMOJI: Record<CardIcon, string> = {
  fitness: '💪',
  book: '📚',
  water: '💧',
  meditation: '🧘',
  work: '💼',
  heart: '❤️',
  sun: '🌅',
  moon: '🌙',
  coffee: '☕',
  walk: '🚶',
  star: '⭐',
  check: '✅',
};
