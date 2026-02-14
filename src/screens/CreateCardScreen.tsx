import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useCards } from '../context/CardsContext';
import { CARD_ICONS, CATEGORIES, ICON_EMOJI } from '../constants/icons';
import type { CardIcon, CardCategory } from '../types';

const COUNTDOWN_OPTIONS = [
  { label: '1 分钟', seconds: 60 },
  { label: '5 分钟', seconds: 300 },
  { label: '10 分钟', seconds: 600 },
  { label: '15 分钟', seconds: 900 },
  { label: '25 分钟', seconds: 1500 },
  { label: '30 分钟', seconds: 1800 },
];

const MIN_CUSTOM_MINUTES = 1;
const MAX_CUSTOM_MINUTES = 120;

export default function CreateCardScreen() {
  const navigation = useNavigation();
  const { addCard } = useCards();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState<CardIcon>('star');
  const [category, setCategory] = useState<CardCategory>('habit');
  const [countdownSeconds, setCountdownSeconds] = useState(300);
  const [isCustomCountdown, setIsCustomCountdown] = useState(false);
  const [customMinutes, setCustomMinutes] = useState('5');

  const effectiveSeconds = isCustomCountdown
    ? Math.round(parseFloat(customMinutes || '0') * 60) || 0
    : countdownSeconds;

  const handleCreate = async () => {
    const t = title.trim();
    if (!t) {
      Alert.alert('提示', '请填写任务名称');
      return;
    }
    const seconds = effectiveSeconds;
    if (seconds < 60) {
      Alert.alert('提示', `倒计时至少 1 分钟，当前为 ${seconds ? `${(seconds / 60).toFixed(1)} 分钟` : '未设置'}`);
      return;
    }
    if (seconds > MAX_CUSTOM_MINUTES * 60) {
      Alert.alert('提示', `倒计时不超过 ${MAX_CUSTOM_MINUTES} 分钟`);
      return;
    }
    await addCard({
      title: t,
      description: description.trim(),
      icon,
      category,
      countdownSeconds: seconds,
    });
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.label}>任务名称 *</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="例如：晨间冥想"
          placeholderTextColor="#999"
          maxLength={50}
        />

        <Text style={styles.label}>任务描述（选填）</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="简要描述这个任务"
          placeholderTextColor="#999"
          multiline
          maxLength={200}
        />

        <Text style={styles.label}>图标</Text>
        <View style={styles.iconRow}>
          {CARD_ICONS.map(({ value }) => (
            <TouchableOpacity
              key={value}
              style={[styles.iconBtn, icon === value && styles.iconBtnActive]}
              onPress={() => setIcon(value)}
            >
              <Text style={styles.iconEmoji}>{ICON_EMOJI[value]}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>分类</Text>
        <View style={styles.categoryRow}>
          {CATEGORIES.map(({ value, label }) => (
            <TouchableOpacity
              key={value}
              style={[styles.categoryBtn, category === value && styles.categoryBtnActive]}
              onPress={() => setCategory(value)}
            >
              <Text style={[styles.categoryBtnText, category === value && styles.categoryBtnTextActive]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>倒计时时长</Text>
        <View style={styles.countdownRow}>
          {COUNTDOWN_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.seconds}
              style={[
                styles.countdownBtn,
                !isCustomCountdown && countdownSeconds === opt.seconds && styles.countdownBtnActive,
              ]}
              onPress={() => {
                setIsCustomCountdown(false);
                setCountdownSeconds(opt.seconds);
              }}
            >
              <Text
                style={[
                  styles.countdownBtnText,
                  !isCustomCountdown && countdownSeconds === opt.seconds && styles.countdownBtnTextActive,
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={[styles.countdownBtn, isCustomCountdown && styles.countdownBtnActive]}
            onPress={() => setIsCustomCountdown(true)}
          >
            <Text
              style={[
                styles.countdownBtnText,
                isCustomCountdown && styles.countdownBtnTextActive,
              ]}
            >
              自定义
            </Text>
          </TouchableOpacity>
        </View>
        {isCustomCountdown && (
          <View style={styles.customRow}>
            <TextInput
              style={styles.customInput}
              value={customMinutes}
              onChangeText={setCustomMinutes}
              placeholder={`${MIN_CUSTOM_MINUTES}-${MAX_CUSTOM_MINUTES}`}
              placeholderTextColor="#999"
              keyboardType="number-pad"
              maxLength={3}
            />
            <Text style={styles.customUnit}>分钟</Text>
          </View>
        )}

        <Text style={styles.hint}>创建后不可修改，仅可删除</Text>

        <TouchableOpacity style={styles.submitBtn} onPress={handleCreate} activeOpacity={0.9}>
          <Text style={styles.submitBtnText}>创建任务卡片</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 40 },
  label: { fontSize: 15, fontWeight: '600', color: '#333', marginBottom: 8, marginTop: 16 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#1a1a1a',
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  iconRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  iconBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnActive: { backgroundColor: '#3498db', borderWidth: 2, borderColor: '#2980b9' },
  iconEmoji: { fontSize: 24 },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  categoryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#fff',
  },
  categoryBtnActive: { backgroundColor: '#3498db' },
  categoryBtnText: { fontSize: 14, color: '#555' },
  categoryBtnTextActive: { color: '#fff', fontWeight: '600' },
  countdownRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  countdownBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#fff',
  },
  countdownBtnActive: { backgroundColor: '#2ecc71' },
  countdownBtnText: { fontSize: 14, color: '#555' },
  countdownBtnTextActive: { color: '#fff', fontWeight: '600' },
  customRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 8 },
  customInput: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#1a1a1a',
    width: 100,
    borderWidth: 2,
    borderColor: '#2ecc71',
  },
  customUnit: { fontSize: 16, color: '#333' },
  hint: { fontSize: 13, color: '#e67e22', marginTop: 20 },
  submitBtn: {
    marginTop: 24,
    backgroundColor: '#3498db',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  submitBtnText: { fontSize: 17, fontWeight: '600', color: '#fff' },
});
