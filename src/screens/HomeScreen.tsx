import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  useWindowDimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCards } from '../context/CardsContext';
import type { TaskCard } from '../types';
import { ICON_EMOJI } from '../constants/icons';
import type { RootStackParamList } from '../navigation';

type Nav = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

function CardItem({
  card,
  onPress,
  onDelete,
}: {
  card: TaskCard;
  onPress: () => void;
  onDelete: () => void;
}) {
  const width = useWindowDimensions().width;
  const mins = Math.round(card.countdownSeconds / 60);

  return (
    <TouchableOpacity
      style={[styles.card, { width: width - 32 }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardIcon}>{ICON_EMOJI[card.icon]}</Text>
        <View style={styles.cardTitleWrap}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {card.title}
          </Text>
          {card.description ? (
            <Text style={styles.cardDesc} numberOfLines={1}>
              {card.description}
            </Text>
          ) : null}
        </View>
        <Text style={styles.cardMins}>{mins} 分钟</Text>
      </View>
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <Text style={styles.deleteBtnText}>删除</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { cards, deleteCard } = useCards();

  const handleDelete = (card: TaskCard) => {
    Alert.alert('删除任务', `确定删除「${card.title}」吗？此操作不可恢复。`, [
      { text: '取消', style: 'cancel' },
      { text: '删除', style: 'destructive', onPress: () => deleteCard(card.id) },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>每日任务</Text>
        <Text style={styles.subtitle}>点击卡片开始倒计时</Text>
      </View>
      <FlatList
        data={cards}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>暂无任务，点击右下角 + 添加</Text>
        }
        renderItem={({ item }) => (
          <CardItem
            card={item}
            onPress={() => navigation.navigate('Countdown', { card: item })}
            onDelete={() => handleDelete(item)}
          />
        )}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreateCard')}
        activeOpacity={0.9}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  title: { fontSize: 28, fontWeight: '700', color: '#1a1a1a' },
  subtitle: { fontSize: 14, color: '#666', marginTop: 4 },
  list: { padding: 16, paddingBottom: 100 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  cardIcon: { fontSize: 32, marginRight: 12 },
  cardTitleWrap: { flex: 1, minWidth: 0 },
  cardTitle: { fontSize: 17, fontWeight: '600', color: '#1a1a1a' },
  cardDesc: { fontSize: 13, color: '#888', marginTop: 2 },
  cardMins: { fontSize: 13, color: '#666', marginLeft: 8 },
  deleteBtn: { marginTop: 10, alignSelf: 'flex-end' },
  deleteBtnText: { fontSize: 14, color: '#e74c3c' },
  empty: { textAlign: 'center', color: '#999', marginTop: 48, fontSize: 15 },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 32,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3498db',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#3498db',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  fabText: { fontSize: 28, color: '#fff', fontWeight: '300' },
});
