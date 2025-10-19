import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import newsService from '../../../services/SQLite';
import eventEmitter from '../../../utils/eventEmitter';

export default function SettingsScreen() {
  const [lastReset, setLastReset] = useState(null);
  const [newsCount, setNewsCount] = useState({ total: 0, byCategory: [] });


  const loadData = () => {
    try {
      setLastReset(newsService.getLastReset());
      setNewsCount(newsService.countNews());
    } catch (error) {
      alert('Error while trying to get the data.');
    }
  };

  useEffect(() => {
    loadData();
    const unsubscribe = eventEmitter.on('newsUpdated', loadData);
    return () => unsubscribe(); // Cleanup listener on unmount
  }, []);

 
  const handleReset = () => {
    try {
      newsService.resetDatabase();
      loadData(); // Refresh data after reset
      alert('Memory has been reset.');
    } catch (error) {
      alert('Error while trying to reset the memory.');
    }
  };



  return (
    <SafeAreaView className="flex-1 bg-gray-100 dark:bg-gray-900">
      <View className="flex-1 p-4">
        <Text className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-4">
          Settings
        </Text>
        <Text className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
          Memory status
        </Text>
        <Text className="text-gray-800 dark:text-gray-200 mb-2">
          Last memory reset: {lastReset ? new Date(lastReset).toLocaleString() : 'Never'}
        </Text>
        <Text className="text-gray-800 dark:text-gray-200 mb-2">
          Total News Count: {newsCount.total}
        </Text>
        <Text className="text-gray-800 dark:text-gray-200 mb-4">
          News by category:
        </Text>
        {newsCount.byCategory.length > 0 ? (
          newsCount.byCategory.map((item) => (
            <Text key={item.category} className="text-gray-800 dark:text-gray-200">
              {item.category}: {item.count}
            </Text>
          ))
        ) : (
          <Text className="text-gray-600 dark:text-gray-400">There is no news in any category.</Text>
        )}
        <TouchableOpacity
          onPress={handleReset}
          className="mt-4 p-2 bg-red-500 rounded"
        >
          <Text className="text-white text-center">Reset News memory</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}