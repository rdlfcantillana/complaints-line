import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import HomeScreen from './HomeScreen';
import ResponsesScreen from './ResponsesScreen';
import NotificationsScreen from './NotificationsScreen';
import ProfileScreen from './ProfileScreen';
import { useUnreadNotifications } from '../hooks/useUnreadNotifications';
import { useTheme } from '../context/ThemeContext';
import { fontSize, fontWeight, letterSpacing, type Palette } from '../theme';
import type { HomeTabParamList } from '../navigation/types';

const Tab = createBottomTabNavigator<HomeTabParamList>();

type TabName = keyof HomeTabParamList;

const TAB_ICONS: Record<TabName, { active: string; inactive: string }> = {
  Quejas: { active: 'clipboard', inactive: 'clipboard-outline' },
  Responses: { active: 'chatbubbles', inactive: 'chatbubbles-outline' },
  Notifications: { active: 'notifications', inactive: 'notifications-outline' },
  Profile: { active: 'person', inactive: 'person-outline' },
};

function HomeTabs() {
  const { unreadCount, refreshUnread } = useUnreadNotifications();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <Tab.Navigator
      initialRouteName="Quejas"
      screenListeners={{ focus: refreshUnread }}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarHideOnKeyboard: true,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarBadgeStyle: styles.tabBadge,
        tabBarIcon: ({ focused, color }) => {
          const icons = TAB_ICONS[route.name] || TAB_ICONS.Quejas;
          return (
            <Icon
              name={focused ? icons.active : icons.inactive}
              color={color}
              size={24}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="Quejas"
        component={HomeScreen}
        options={{ tabBarLabel: 'Quejas' }}
      />
      <Tab.Screen
        name="Responses"
        component={ResponsesScreen}
        options={{ tabBarLabel: 'Respuestas' }}
      />
      <Tab.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          tabBarLabel: 'Avisos',
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          tabBarAccessibilityLabel:
            unreadCount > 0 ? `Avisos, ${unreadCount} sin leer` : 'Avisos',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Perfil' }}
      />
    </Tab.Navigator>
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    tabBar: {
      backgroundColor: colors.surface,
      borderTopColor: colors.border,
      borderTopWidth: 1,
      elevation: 0,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
    },
    tabLabel: {
      fontSize: fontSize.xs,
      fontWeight: fontWeight.medium,
      letterSpacing: letterSpacing.label,
    },
    tabBadge: {
      backgroundColor: colors.accent,
      color: colors.onAccent,
      fontSize: 11,
      fontWeight: fontWeight.bold,
    },
  });

export default HomeTabs;
