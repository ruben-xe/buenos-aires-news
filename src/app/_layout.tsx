import "../global.css";
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import React from "react";

export default function RootLayout() {
  const colorScheme = useColorScheme(); 
  return (
    <SafeAreaProvider>

      <Tabs
        screenOptions={{
          tabBarActiveTintColor: colorScheme === 'dark' ? '#60a5fa' : '#3b82f6', 
          tabBarInactiveTintColor: colorScheme === 'dark' ? '#9ca3af' : '#6b7280', 
          tabBarStyle: {
            backgroundColor: colorScheme === 'dark' ? '#1f2937' : '#fff', 
            borderTopColor: colorScheme === 'dark' ? '#374151' : '#e5e7eb', 
            paddingBottom: 0,
          },
        }}
      >
        <Tabs.Screen
          name="(tabs)/home"
          options={{
            title: 'News',
            headerShown: false, 
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="newspaper-sharp" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="(tabs)/search"
          options={{
            title: 'Search',
            headerShown: false,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="search-sharp" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
    </SafeAreaProvider>
  );
}