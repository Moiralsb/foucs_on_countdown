import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform, Vibration } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';
import { useCards } from '../context/CardsContext';
import { ICON_EMOJI } from '../constants/icons';
import type { RootStackParamList } from '../navigation';

const ENCOURAGEMENTS = [
  '太棒了！继续保持～',
  '完成得真好！',
  '你又完成了一次，厉害！',
  '坚持就是胜利！',
  '今天也很棒！',
];

type CountdownRoute = RouteProp<RootStackParamList, 'Countdown'>;

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default function CountdownScreen() {
  const navigation = useNavigation();
  const { params } = useRoute<CountdownRoute>();
  const { card } = params;
  const { addExecution } = useCards();
  const [remaining, setRemaining] = useState(card.countdownSeconds);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const vibrationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopVibration = () => {
    if (Platform.OS === 'android') {
      try {
        Vibration.cancel();
      } catch {}
    } else {
      if (vibrationIntervalRef.current) {
        clearInterval(vibrationIntervalRef.current);
        vibrationIntervalRef.current = null;
      }
    }
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      stopVibration();
    };
  }, []);

  useEffect(() => {
    if (!running || remaining <= 0) return;
    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, remaining]);

  useEffect(() => {
    if (remaining === 0 && running) {
      setRunning(false);
      setCompleted(true);
      // 声音提示（一次性）。使用本地音效：将 complete.mp3 放入项目 assets 目录后，改为下面「本地音效」的写法
      (async () => {
        try {
          // 方式一：在线音效（默认，无需本地文件）
          // const { sound } = await Audio.Sound.createAsync(
            // { uri: 'https://assets.mixkit.co/active_storage/sfx/2869.wav' },
            // { shouldPlay: true }
          // );
          // await sound.playAsync();
          // 方式二：本地音效（把 complete.mp3 放到项目根目录 assets 下后，注释上面两行，取消下面注释）
          const { sound } = await Audio.Sound.createAsync(require('../../assets/complete.wav'));
          await sound.playAsync();
        } catch {}
      })();
    }
  }, [remaining, running]);

  // 完成页持续震动（加强版），直到用户点击确定
  useEffect(() => {
    if (!completed) return;
    if (Platform.OS === 'android') {
      // 循环：震 1 秒、停 0.3 秒，重复（时长加大更明显）
      Vibration.vibrate([0, 1000, 300, 1000], true);
    } else {
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        vibrationIntervalRef.current = setInterval(() => {
          try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          } catch {}
        }, 350);
      } catch {}
    }
    return () => stopVibration();
  }, [completed]);

  const handleCompleteConfirm = async () => {
    stopVibration();
    await addExecution(card.id);
    const msg = ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
    Alert.alert('任务完成 🎉', msg, [
      { text: '确定', onPress: () => navigation.goBack() },
    ]);
  };

  if (completed) {
    return (
      <View style={styles.container}>
        <View style={styles.completeCard}>
          <Text style={styles.completeEmoji}>🎉</Text>
          <Text style={styles.completeTitle}>时间到！</Text>
          <Text style={styles.completeSubtitle}>{card.title}</Text>
          <TouchableOpacity style={styles.doneBtn} onPress={handleCompleteConfirm}>
            <Text style={styles.doneBtnText}>确认完成并记录</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{ICON_EMOJI[card.icon]}</Text>
      <Text style={styles.title} numberOfLines={1}>
        {card.title}
      </Text>
      <Text style={styles.time}>{formatTime(remaining)}</Text>
      <TouchableOpacity
        style={[styles.controlBtn, running && styles.controlBtnPause]}
        onPress={() => setRunning((r) => !r)}
      >
        <Text style={styles.controlBtnText}>{running ? '暂停' : '开始'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  icon: { fontSize: 64, marginBottom: 16 },
  title: { fontSize: 22, color: '#eee', marginBottom: 24 },
  time: { fontSize: 72, fontWeight: '200', color: '#fff', fontVariant: ['tabular-nums'] },
  controlBtn: {
    marginTop: 48,
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 30,
    backgroundColor: '#3498db',
  },
  controlBtnPause: { backgroundColor: '#e74c3c' },
  controlBtnText: { fontSize: 18, color: '#fff', fontWeight: '600' },
  completeCard: {
    backgroundColor: '#16213e',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    maxWidth: 320,
  },
  completeEmoji: { fontSize: 56, marginBottom: 12 },
  completeTitle: { fontSize: 26, fontWeight: '700', color: '#fff', marginBottom: 8 },
  completeSubtitle: { fontSize: 16, color: '#aaa', marginBottom: 24 },
  doneBtn: {
    backgroundColor: '#2ecc71',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 14,
  },
  doneBtnText: { fontSize: 16, color: '#fff', fontWeight: '600' },
});
