import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useCards } from '../context/CardsContext';
import { requestPermissions } from '../notifications';
import { ICON_EMOJI } from '../constants/icons';

function parseTimeToDate(timeStr: string): Date {
  const [h = 9, m = 0] = timeStr.split(':').map(Number);
  const d = new Date();
  d.setHours(isNaN(h) ? 9 : h, isNaN(m) ? 0 : m, 0, 0);
  return d;
}

function formatTimeFromDate(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export default function SettingsScreen() {
  const { cards, notificationSettings, setNotificationSettings } = useCards();
  const [reminderEnabled, setReminderEnabled] = useState(notificationSettings.reminderEnabled);
  const [reminderTime, setReminderTime] = useState(notificationSettings.reminderTime);
  const [reminderDate, setReminderDate] = useState(() => parseTimeToDate(notificationSettings.reminderTime));
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [mustDoIds, setMustDoIds] = useState<string[]>(notificationSettings.mustDoCardIds);

  useEffect(() => {
    setReminderEnabled(notificationSettings.reminderEnabled);
    setReminderTime(notificationSettings.reminderTime);
    setReminderDate(parseTimeToDate(notificationSettings.reminderTime));
    setMustDoIds(notificationSettings.mustDoCardIds);
  }, [notificationSettings]);

  const save = async () => {
    const timeStr = formatTimeFromDate(reminderDate);
    await setNotificationSettings({
      reminderEnabled,
      reminderTime: timeStr,
      mustDoCardIds: mustDoIds,
    });
    Alert.alert('已保存', '通知设置已更新。每日将在设定时间、+30分钟、+60分钟各提醒一次（若未完成）。');
  };

  const onTimeChange = (_event: unknown, date?: Date) => {
    if (Platform.OS === 'android') setShowTimePicker(false);
    if (date) {
      setReminderDate(date);
      setReminderTime(formatTimeFromDate(date));
    }
  };

  const toggleCard = (cardId: string) => {
    if (mustDoIds.includes(cardId)) {
      setMustDoIds(mustDoIds.filter((id) => id !== cardId));
    } else {
      setMustDoIds([...mustDoIds, cardId]);
    }
  };

  const requestNotifPermission = async () => {
    const granted = await requestPermissions();
    if (!granted) {
      Alert.alert(
        '需要通知权限',
        '请在系统设置中允许通知，以便接收每日任务提醒。'
      );
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity style={styles.permBtn} onPress={requestNotifPermission}>
        <Text style={styles.permBtnText}>请求通知权限</Text>
      </TouchableOpacity>

      <View style={styles.row}>
        <Text style={styles.label}>开启每日提醒</Text>
        <Switch
          value={reminderEnabled}
          onValueChange={setReminderEnabled}
          trackColor={{ false: '#ddd', true: '#3498db' }}
          thumbColor="#fff"
        />
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>提醒时间</Text>
        <TouchableOpacity
          style={styles.timeTouchable}
          onPress={() => setShowTimePicker(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.timeText}>{reminderTime}</Text>
          <Text style={styles.timeHint}>点击滑动选择</Text>
        </TouchableOpacity>
      </View>
      {showTimePicker && (
        <>
          {Platform.OS === 'ios' ? (
            <Modal transparent animationType="slide">
              <TouchableOpacity
                style={styles.modalOverlay}
                activeOpacity={1}
                onPress={() => setShowTimePicker(false)}
              />
              <View style={styles.pickerWrap}>
                <View style={styles.pickerToolbar}>
                  <TouchableOpacity onPress={() => setShowTimePicker(false)}>
                    <Text style={styles.pickerDone}>确定</Text>
                  </TouchableOpacity>
                </View>
                <DateTimePicker
                  value={reminderDate}
                  mode="time"
                  display="spinner"
                  onChange={onTimeChange}
                />
              </View>
            </Modal>
          ) : (
            <DateTimePicker
              value={reminderDate}
              mode="time"
              display="spinner"
              onChange={onTimeChange}
            />
          )}
        </>
      )}
      <Text style={styles.hint}>未在提醒时间后 30 分钟内完成时，将再次提醒（最多再提醒 2 次）</Text>

      <Text style={styles.sectionTitle}>每日必做任务（勾选后会在设定时间收到通知）</Text>
      {cards.length === 0 ? (
        <Text style={styles.empty}>暂无任务，请先在「任务」页添加</Text>
      ) : (
        cards.map((card) => (
          <TouchableOpacity
            key={card.id}
            style={styles.cardRow}
            onPress={() => toggleCard(card.id)}
            activeOpacity={0.7}
          >
            <Text style={styles.cardIcon}>{ICON_EMOJI[card.icon]}</Text>
            <Text style={styles.cardTitle}>{card.title}</Text>
            <View style={[styles.checkbox, mustDoIds.includes(card.id) && styles.checkboxOn]}>
              {mustDoIds.includes(card.id) && <Text style={styles.checkmark}>✓</Text>}
            </View>
          </TouchableOpacity>
        ))
      )}

      <TouchableOpacity style={styles.saveBtn} onPress={save}>
        <Text style={styles.saveBtnText}>保存设置</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 20, paddingBottom: 40 },
  permBtn: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 20,
    alignItems: 'center',
  },
  permBtnText: { fontSize: 15, color: '#3498db', fontWeight: '600' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  label: { fontSize: 16, color: '#1a1a1a' },
  timeTouchable: {
    alignItems: 'flex-end',
  },
  timeText: { fontSize: 18, fontWeight: '600', color: '#3498db' },
  timeHint: { fontSize: 12, color: '#888', marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  pickerWrap: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 24,
  },
  pickerToolbar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#eee',
  },
  pickerDone: { fontSize: 17, color: '#3498db', fontWeight: '600' },
  hint: { fontSize: 12, color: '#666', marginTop: -4, marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 12 },
  empty: { color: '#999', marginBottom: 20 },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
  },
  cardIcon: { fontSize: 24, marginRight: 12 },
  cardTitle: { flex: 1, fontSize: 15, color: '#1a1a1a' },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ccc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: '#3498db', borderColor: '#3498db' },
  checkmark: { color: '#fff', fontSize: 14, fontWeight: '700' },
  saveBtn: {
    marginTop: 24,
    backgroundColor: '#3498db',
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  saveBtnText: { fontSize: 17, fontWeight: '600', color: '#fff' },
});
