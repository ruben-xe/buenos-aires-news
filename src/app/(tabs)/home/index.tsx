import React from 'react';
import { View, Text, TouchableOpacity, FlatList, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Linking from 'expo-linking';
import { useEffect, useState } from 'react';
import newsService from '../../../services/SQLite';

const apiKey = process.env.EXPO_PUBLIC_NEWS_API_KEY
;
console.log('key:', apiKey);

const CATEGORIES = ['general', 'business', 'entertainment', 'health', 'science', 'sports', 'technology'];

export default function HomeScreen() {
  const [selectedCategory, setSelectedCategory] = useState('general');
  const [newsItems, setNewsItems] = useState([]);

  // Initialize database
  useEffect(() => {
    newsService.initDatabase();
    listNewsByCategory('general'); // Load initial category
  }, []);

  // Fetch and store news from API
  const fetchAndStoreNews = async (category) => {
    try {
      const response = await fetch(
        `https://newsapi.org/v2/top-headlines?country=us&category=${category}&apiKey=${apiKey}`
      );
      const data = await response.json();
      if (data.status === 'ok') {
        newsService.storeNews(data.articles, category);
        console.log(`News from ${category} category has been loaded to db.`);
      } else {
        console.log('Error saving news:' + data.message);
      }
    } catch (error) {
      console.error('Error fetching news:', error);
    }
  };

  const listNewsByCategory = (category) => {
    try {
      const fetchedNews = newsService.listNewsByCategory(category);
      setNewsItems(fetchedNews);
      setSelectedCategory(category);
    } catch (error) {
      alert('Error while trying to load news from the database.');
    }
  };

 return (
    <SafeAreaView className="flex-1 bg-gray-100 dark:bg-gray-900">
      <View className="flex-1 p-4">
        <Text className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-4">
          Categories
        </Text>

        {/* categories buttons */}
        <View className="flex-row flex-wrap justify-center mb-4">
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              onPress={() => {
                fetchAndStoreNews(cat).then(() => {
                listNewsByCategory(cat);
                });
              }}
              className={`m-1 p-2 rounded ${
                cat === selectedCategory
                  ? 'bg-blue-700 dark:bg-blue-600 border-2 border-blue-400 dark:border-blue-300'
                  : 'bg-blue-500 dark:bg-blue-500 border-2 border-transparent'
              }`}
            >
              <Text
                className={`capitalize ${
                  cat === selectedCategory ? 'text-white font-bold' : 'text-white'
                }`}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* News's list */}
        <FlatList
          data={newsItems}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View className="mb-4 p-4 bg-white dark:bg-gray-800 rounded shadow">
              {item.imageUrl ? (
                <Image
                  source={{ uri: item.imageUrl }}
                  className="w-full h-40 rounded mb-2"
                  resizeMode="cover"
                  onError={() => console.log(`Failed to load image for ${item.title}`)}
                />
              ) : (
                <View className="w-full h-40 bg-gray-300 dark:bg-gray-700 rounded mb-2 flex items-center justify-center">
                  <Text className="text-gray-600 dark:text-gray-400">No image available</Text>
                </View>
              )}
              <Text className="text-xl font-bold text-gray-900 dark:text-white">{item.title}</Text>
              <Text className="text-gray-600 dark:text-gray-400">{item.description}</Text>
              <Text className="text-sm text-gray-500 dark:text-gray-300 mt-2">
                Published: {item.publishedAt}
              </Text>
              <TouchableOpacity onPress={() => Linking.openURL(item.url)}>
                <Text className="text-blue-500 dark:text-blue-300 mt-1">Read more...</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}