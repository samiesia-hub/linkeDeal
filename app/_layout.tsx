import { useState, useEffect } from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View, Text } from 'react-native';
import store from '../constants/store';
import { translations } from '../constants/translations';

export default function Layout() {
  const [lang, setLang] = useState(store.getLanguage());

  useEffect(() => {
    const charger = () => {
      setLang(store.getLanguage());
    };
    charger();
    return store.subscribe(charger);
  }, []);

  const t = (key: keyof typeof translations['fr']) => {
    return translations[lang][key] || translations['fr'][key] || String(key);
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#e2e8f0',
          height: 70,
          paddingBottom: 10,
          paddingTop: 6,
        },
        tabBarShowLabel: true,
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#a0aec0',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarLabel: t('home'),
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={24}
              color={focused ? '#2563eb' : '#a0aec0'}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="explorer"
        options={{
          tabBarLabel: t('projects'),
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'briefcase' : 'briefcase-outline'}
              size={24}
              color={focused ? '#2563eb' : '#a0aec0'}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="messagerie"
        options={{
          tabBarLabel: t('messaging'),
          tabBarBadge: 1,
          tabBarBadgeStyle: {
            backgroundColor: '#e53e3e',
            color: '#fff',
            fontSize: 10,
          },
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'chatbubbles' : 'chatbubbles-outline'}
              size={24}
              color={focused ? '#2563eb' : '#a0aec0'}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="favoris"
        options={{
          tabBarLabel: t('capital'),
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'people' : 'people-outline'}
              size={24}
              color={focused ? '#2563eb' : '#a0aec0'}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          tabBarLabel: t('settings'),
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'settings' : 'settings-outline'}
              size={24}
              color={focused ? '#2563eb' : '#a0aec0'}
            />
          ),
        }}
      />
    </Tabs>
  );
}