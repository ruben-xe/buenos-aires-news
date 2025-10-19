import React from 'react';
import { View, Text, TouchableOpacity, FlatList, Image, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Linking from 'expo-linking';
import { useState } from 'react';
import newsService from '../../services/SQLite';

const EXPO_PUBLIC_NEWS_API_KEY = process.env.EXPO_PUBLIC_NEWS_API_KEY;

export default function SearchScreen() {
  const [searchPhrase, setSearchPhrase] = useState('');
  const [newsItems, setNewsItems] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);

  // Load search history on mount
  const loadSearchHistory = () => {
    try {
      const history = newsService.getSearchHistory();
      setSearchHistory(history);
    } catch (error) {
      alert('Error al cargar el historial de búsqueda.');
    }
  };

 
  const searchNews = async () => {
    if (!searchPhrase.trim()) {
      alert('Please enter a search phrase.');
      return;
    }
    try {
      const response = await fetch(
        `https://newsapi.org/v2/everything?q=${encodeURIComponent(searchPhrase)}&language=en&apiKey=${EXPO_PUBLIC_NEWS_API_KEY}`
      );
      const data = await response.json();
      if (data.status === 'ok') {
        newsService.storeNews(data.articles, 'search'); // Store with category 'search'
        newsService.saveSearchPhrase(searchPhrase);
        const fetchedNews = newsService.listNewsByCategory('search');
        setNewsItems(fetchedNews);
        loadSearchHistory(); // Refresh history
      } else {
        alert('Error fetching news:: ' + data.message);
      }
    } catch (error) {
      console.error('Error fetching news:', error);
      alert('Error fetching news:.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-100 dark:bg-gray-900">
      <View className="flex-1 p-4">
        <Text className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-4">
          Search News
        </Text>

        <View className="flex-row mb-4">
          <TextInput
            className="flex-1 p-2 bg-white dark:bg-gray-800 rounded-l border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white"
            placeholder="Search by keywords..."
            placeholderTextColor="#6b7280"
            value={searchPhrase}
            onChangeText={setSearchPhrase}
            onSubmitEditing={searchNews}
          />
          <TouchableOpacity
            onPress={searchNews}
            className="p-2 bg-blue-500 rounded-r"
          >
            <Text className="text-white">Search</Text>
          </TouchableOpacity>
        </View>

        <Text className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
          Search History:
        </Text>
        <FlatList
          data={searchHistory}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => {
                setSearchPhrase(item.phrase);
                searchNews();
              }}
              className="p-2"
            >
              <Text className="text-gray-800 dark:text-gray-200">{item.phrase}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text className="text-gray-600 dark:text-gray-400">There are no searches </Text>
          }
        />

        {/* Search Results */}
        <Text className="text-lg font-semibold text-gray-800 dark:text-gray-200 mt-4 mb-2">
          Search results:
        </Text>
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
                  <Text className="text-gray-600 dark:text-gray-400">No image</Text>
                </View>
              )}
              <Text className="text-xl font-bold text-gray-900 dark:text-white">{item.title}</Text>
              <Text className="text-gray-600 dark:text-gray-400">{item.description}</Text>
              <Text className="text-sm text-gray-500 dark:text-gray-300 mt-2">
                Published: {item.publishedAt}
              </Text>
              <TouchableOpacity onPress={() => Linking.openURL(item.url)}>
                <Text className="text-blue-500 dark:text-blue-300 mt-1">Read more</Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <Text className="text-gray-600 dark:text-gray-400">No Results</Text>
          }
        />
      </View>
    </SafeAreaView>
  );
}