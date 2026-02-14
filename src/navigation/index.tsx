import React from 'react';
import { Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { RootStackParamList, MainTabParamList } from './types';
import HomeScreen from '../screens/HomeScreen';
import CreateCardScreen from '../screens/CreateCardScreen';
import CountdownScreen from '../screens/CountdownScreen';
import CalendarScreen from '../screens/CalendarScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  const insets = useSafeAreaInsets();
  const androidPaddingBottom = Math.max(insets.bottom, 20) + 8;
  const androidTabBarHeight = 56 + androidPaddingBottom;

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#3498db',
        tabBarInactiveTintColor: '#888',
        headerStyle: { backgroundColor: '#f5f5f5' },
        headerShadowVisible: false,
        // 仅 Android 调整底部安全区，避免影响 iOS 的 Tab 栏显示
        ...(Platform.OS === 'android' && {
          tabBarStyle: {
            paddingBottom: androidPaddingBottom,
            height: androidTabBarHeight,
            minHeight: androidTabBarHeight,
          },
          tabBarLabelStyle: { fontSize: 12, marginBottom: 0 },
        }),
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: '任务', tabBarLabel: '任务' }}
      />
      <Tab.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{ title: '统计', tabBarLabel: '统计' }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: '设置', tabBarLabel: '设置' }}
      />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#f5f5f5' },
          headerTintColor: '#1a1a1a',
        }}
      >
        <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="CreateCard"
          component={CreateCardScreen}
          options={{ title: '新建任务', headerBackTitle: '返回' }}
        />
        <Stack.Screen
          name="Countdown"
          component={CountdownScreen}
          options={{ title: '倒计时', headerBackTitle: '返回' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export type { RootStackParamList, MainTabParamList };
