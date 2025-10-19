import { Drawer } from 'expo-router/drawer';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import React from 'react';

export default function DrawerLayout() {
    const colorScheme = useColorScheme(); 
    return (
        <SafeAreaProvider>

            <Drawer
                screenOptions={{
                    headerStyle: {
                        backgroundColor: colorScheme === 'dark' ? '#1e40af' : '#3b82f6', 
                    },
                    headerTintColor: colorScheme === 'dark' ? '#f3f4f6' : '#fff',
                    drawerActiveTintColor: colorScheme === 'dark' ? '#f0f7ffff' : '#3b82f6', 
                    drawerInactiveTintColor: colorScheme === 'dark' ? '#dbe6f9ff' : '#6b7280', 
                    drawerStyle: {
                        backgroundColor: colorScheme === 'dark' ? '#1a2d5aff' : '#d2e1f6ff', 
                        width: 250,
                    },

                }}
            >
                <Drawer.Screen
                    name="index"
                    options={{
                        drawerLabel: 'Buenos Aires News',
                        title: 'Buenos Aires News',
                        drawerIcon: ({ size, color }) => (
                            <Ionicons name="home-outline" size={size} color={color} />
                        ),
                    }}
                />
                <Drawer.Screen
                    name="settings"
                    options={{
                        drawerLabel: 'Settings',
                        title: 'Settings',
                        drawerIcon: ({ size, color }) => (
                            <Ionicons name="settings-outline" size={size} color={color} />
                        ),
                    }}
                />
            </Drawer>
        </SafeAreaProvider>
    );
}