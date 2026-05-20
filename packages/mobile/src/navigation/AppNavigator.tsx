import React from 'react';
import { Text, Platform, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createBottomTabNavigator,
  type BottomTabNavigationOptions,
} from '@react-navigation/bottom-tabs';
import type { RouteProp, ParamListBase } from '@react-navigation/native';
import HomeScreen from '../screens/HomeScreen';
import HistoryScreen from '../screens/HistoryScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { colors, typography } from '../theme';

type TabParamList = {
  Home: undefined;
  History: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

const TAB_ICONS: Record<string, string> = {
  Home: '🛡️',
  History: '🕐',
  Settings: '⚙️',
};

function TabIcon({ name, color }: { name: string; color: string }) {
  return <Text style={{ fontSize: 22, color }}>{TAB_ICONS[name] || '📱'}</Text>;
}

function screenOptions({
  route,
}: {
  route: RouteProp<TabParamList, keyof TabParamList>;
}): BottomTabNavigationOptions {
  return {
    headerShown: false,
    tabBarIcon: ({ color }: { color: string }) => (
      <TabIcon name={route.name} color={color} />
    ),
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.textMuted,
    tabBarStyle: styles.tabBar,
    tabBarLabelStyle: styles.tabBarLabel,
  };
}

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={screenOptions}>
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{ tabBarLabel: '守护' }}
        />
        <Tab.Screen
          name="History"
          component={HistoryScreen}
          options={{ tabBarLabel: '记录' }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ tabBarLabel: '设置' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
    paddingTop: 8,
    height: Platform.OS === 'ios' ? 85 : 60,
  },
  tabBarLabel: {
    ...typography.tabLabel,
  },
});

export default AppNavigator;
