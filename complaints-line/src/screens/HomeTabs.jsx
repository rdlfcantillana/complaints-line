import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import HomeScreen from './HomeScreen';
import ResponsesScreen from './ResponsesScreen';
import NotificationsScreen from './NotificationsScreen';
import ProfileScreen from './ProfileScreen';
import { useUnreadNotifications } from '../hooks/useUnreadNotifications';

const Tab = createBottomTabNavigator();

function HomeTabs() {
  const { unreadCount, refreshUnread } = useUnreadNotifications();

  return (
    <Tab.Navigator
      initialRouteName="Quejas"
      screenListeners={{ focus: refreshUnread }}
    >
      <Tab.Screen
        name="Quejas"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon name="clipboard" color={color} size={size} />
          ),
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Responses"
        component={ResponsesScreen}
        options={{
          tabBarLabel: 'Respuestas',
          tabBarIcon: ({ color, size }) => (
            <Icon name="chatbubbles" color={color} size={size} />
          ),
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          tabBarLabel: 'Avisos',
          tabBarIcon: ({ color, size }) => (
            <Icon name="notifications" color={color} size={size} />
          ),
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          tabBarAccessibilityLabel:
            unreadCount > 0 ? `Avisos, ${unreadCount} sin leer` : 'Avisos',
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Perfil',
          tabBarIcon: ({ color, size }) => (
            <Icon name="person" color={color} size={size} />
          ),
          headerShown: false,
        }}
      />
    </Tab.Navigator>
  );
}

export default HomeTabs;
