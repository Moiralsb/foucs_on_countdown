import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useCards } from '../context/CardsContext';
import { ICON_EMOJI } from '../constants/icons';

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

function getDaysInMonth(year: number, month: number) {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const daysInMonth = last.getDate();
  const startWeekday = first.getDay();
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  const prevLast = new Date(prevYear, prevMonth + 1, 0).getDate();
  const cells: { date: string; day: number; isCurrentMonth: boolean }[] = [];
  for (let i = 0; i < startWeekday; i++) {
    const d = prevLast - startWeekday + 1 + i;
    cells.push({
      date: `${prevYear}-${String(prevMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      day: d,
      isCurrentMonth: false,
    });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      date: `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      day: d,
      isCurrentMonth: true,
    });
  }
  const remaining = 42 - cells.length;
  for (let i = 0; i < remaining; i++) {
    const d = i + 1;
    const nextMonth = month === 11 ? 0 : month + 1;
    const nextYear = month === 11 ? year + 1 : year;
    cells.push({
      date: `${nextYear}-${String(nextMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      day: d,
      isCurrentMonth: false,
    });
  }
  return cells;
}

export default function CalendarScreen() {
  const { cards, getExecutionCountByDate } = useCards();
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [month, setMonth] = useState(() => new Date().getMonth());

  const cells = useMemo(() => getDaysInMonth(year, month), [year, month]);

  const totalByDate = useMemo(() => {
    const map: Record<string, number> = {};
    cells.forEach((c) => {
      const byCard = getExecutionCountByDate(c.date);
      map[c.date] = Object.values(byCard).reduce((a, b) => a + b, 0);
    });
    return map;
  }, [cells, getExecutionCountByDate]);

  const monthLabel = `${year}年${month + 1}月`;

  const goPrev = () => {
    if (month === 0) setYear((y) => y - 1);
    setMonth((m) => (m === 0 ? 11 : m - 1));
  };
  const goNext = () => {
    if (month === 11) setYear((y) => y + 1);
    setMonth((m) => (m === 11 ? 0 : m + 1));
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.monthRow}>
          <TouchableOpacity onPress={goPrev} style={styles.arrowBtn}>
            <Text style={styles.arrowText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.monthTitle}>{monthLabel}</Text>
          <TouchableOpacity onPress={goNext} style={styles.arrowBtn}>
            <Text style={styles.arrowText}>›</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.hint}>每日数字为当日完成任务总次数</Text>
      </View>

      <View style={styles.weekdayRow}>
        {WEEKDAYS.map((d) => (
          <Text key={d} style={styles.weekday}>
            {d}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((cell, i) => (
          <View key={cell.date + i} style={styles.cell}>
            <Text
              style={[
                styles.cellDay,
                !cell.isCurrentMonth && styles.cellDayOther,
                cell.date === new Date().toISOString().slice(0, 10) && styles.cellDayToday,
              ]}
            >
              {cell.day}
            </Text>
            {totalByDate[cell.date] > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{totalByDate[cell.date]}</Text>
              </View>
            )}
          </View>
        ))}
      </View>

      <ScrollView style={styles.list}>
        <Text style={styles.sectionTitle}>今日各任务执行次数</Text>
        {(() => {
          const today = new Date().toISOString().slice(0, 10);
          const byCard = getExecutionCountByDate(today);
          const entries = cards
            .filter((c) => (byCard[c.id] ?? 0) > 0)
            .map((c) => ({ card: c, count: byCard[c.id] ?? 0 }))
            .sort((a, b) => b.count - a.count);
          if (entries.length === 0) {
            return <Text style={styles.empty}>今日暂无完成记录</Text>;
          }
          return entries.map(({ card, count }) => (
            <View key={card.id} style={styles.listRow}>
              <Text style={styles.listIcon}>{ICON_EMOJI[card.icon]}</Text>
              <Text style={styles.listTitle}>{card.title}</Text>
              <Text style={styles.listCount}>{count} 次</Text>
            </View>
          ));
        })()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  arrowBtn: { padding: 8 },
  arrowText: { fontSize: 28, color: '#3498db', fontWeight: '300' },
  monthTitle: { fontSize: 22, fontWeight: '700', color: '#1a1a1a' },
  hint: { fontSize: 13, color: '#666', marginTop: 4 },
  weekdayRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    color: '#888',
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
  },
  cell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cellDay: { fontSize: 15, color: '#1a1a1a', fontWeight: '500' },
  cellDayOther: { color: '#ccc' },
  cellDayToday: { color: '#3498db', fontWeight: '700' },
  badge: {
    position: 'absolute',
    bottom: 2,
    backgroundColor: '#3498db',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 11, color: '#fff', fontWeight: '700' },
  list: { flex: 1, padding: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 12 },
  empty: { color: '#999', fontSize: 14 },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
  },
  listIcon: { fontSize: 24, marginRight: 12 },
  listTitle: { flex: 1, fontSize: 15, color: '#1a1a1a' },
  listCount: { fontSize: 15, fontWeight: '600', color: '#3498db' },
});
