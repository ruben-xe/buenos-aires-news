import * as SQLite from 'expo-sqlite';
import eventEmitter from '../utils/eventEmitter';

const db = SQLite.openDatabaseSync('news.db');

// Initialize the database
const initDatabase = () => {
  try {
    db.withTransactionSync(() => {
      db.execSync(`
        CREATE TABLE IF NOT EXISTS news (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL UNIQUE,
          description TEXT,
          url TEXT,
          category TEXT NOT NULL,
          publishedAt TEXT,
          imageUrl TEXT
        );
        CREATE TABLE IF NOT EXISTS search_history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          phrase TEXT NOT NULL,
          timestamp TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS reset_history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          timestamp TEXT NOT NULL
        );
      `);
      db.execSync('CREATE INDEX IF NOT EXISTS idx_news_category ON news (category);');
      db.execSync('CREATE INDEX IF NOT EXISTS idx_search_history_timestamp ON search_history (timestamp);');
      db.execSync('CREATE INDEX IF NOT EXISTS idx_reset_history_timestamp ON reset_history (timestamp);');
    });
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

const storeNews = (articles, category) => {
  try {
    db.withTransactionSync(() => {
      articles.forEach((article) => {
        db.runSync(
          `INSERT OR IGNORE INTO news (title, description, url, category, publishedAt, imageUrl) VALUES (?, ?, ?, ?, ?, ?);`,
          [
            article.title,
            article.description || 'Sin descripción',
            article.url,
            category,
            article.publishedAt,
            article.urlToImage || '',
          ]
        );
      });
    });
    eventEmitter.emit('newsUpdated'); // Notify listeners
  } catch (error) {
    console.error('Error storing news:', error);
    throw error;
  }
};

const listNewsByCategory = (category) => {
  try {
    return db.getAllSync(
      'SELECT * FROM news WHERE category = ? ORDER BY publishedAt DESC;',
      [category]
    );
  } catch (error) {
    console.error('Error listing news by category:', error);
    throw error;
  }
};


const saveSearchPhrase = (phrase) => {
  try {
    db.withTransactionSync(() => {
      db.runSync(
        'INSERT INTO search_history (phrase, timestamp) VALUES (?, ?);',
        [phrase, new Date().toISOString()]
      );
    });
  } catch (error) {
    console.error('Error saving search phrase:', error);
    throw error;
  }
};


const getSearchHistory = () => {
  try {
    return db.getAllSync('SELECT * FROM search_history ORDER BY timestamp DESC LIMIT 10;');
  } catch (error) {
    console.error('Error retrieving search history:', error);
    throw error;
  }
};


const resetDatabase = () => {
  try {
    db.withTransactionSync(() => {
      db.execSync('DELETE FROM news;');
      db.execSync('DELETE FROM search_history;');
      db.runSync('INSERT INTO reset_history (timestamp) VALUES (?);', [new Date().toISOString()]);
    });
    eventEmitter.emit('newsUpdated'); // Notify listeners
  } catch (error) {
    console.error('Error resetting database:', error);
    throw error;
  }
};


const getLastReset = () => {
  try {
    const result = db.getFirstSync('SELECT timestamp FROM reset_history ORDER BY timestamp DESC LIMIT 1;');
    return result ? result.timestamp : null;
  } catch (error) {
    console.error('Error retrieving last reset:', error);
    throw error;
  }
};


const countNews = () => {
  try {
    const total = db.getFirstSync('SELECT COUNT(*) AS count FROM news;');
    const byCategory = db.getAllSync('SELECT category, COUNT(*) AS count FROM news GROUP BY category;');
    return { total: total.count, byCategory };
  } catch (error) {
    console.error('Error counting news:', error);
    throw error;
  }
};

export default {
  initDatabase,
  storeNews,
  listNewsByCategory,
  saveSearchPhrase,
  getSearchHistory,
  resetDatabase,
  getLastReset,
  countNews,
};