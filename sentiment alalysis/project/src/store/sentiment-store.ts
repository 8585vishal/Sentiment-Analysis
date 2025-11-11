import { create } from 'zustand';
import { Tweet, SentimentResult, TrendingTopic, ChartDataPoint } from '../types/sentiment';
import { generateId } from '../lib/utils';
import { twitterService } from '../lib/twitter-service';
import { geminiService, SentimentAnalysisResult } from '../lib/gemini-service';

interface SentimentState {
  tweets: Tweet[];
  sentiments: SentimentResult[];
  topics: TrendingTopic[];
  chartData: ChartDataPoint[];
  isLoading: boolean;
  error: string | null;
  lastUpdate: Date | null;
  
  // Actions
  addTweet: (tweet: Tweet) => Promise<void>;
  addSentiment: (sentiment: SentimentResult) => void;
  updateTrendingTopics: (topics: TrendingTopic[]) => void;
  refreshData: () => Promise<void>;
  clearError: () => void;
}

// Mock data generator
const generateMockTweet = (): Tweet => {
  const authors = ['@PoliticalAnalyst', '@NewsReporter', '@CitizenVoice', '@PolicyExpert', '@DataScientist'];
  const topics = ['election', 'policy', 'debate', 'vote', 'democracy', 'reform'];
  const locations = ['New York', 'California', 'Texas', 'Florida', 'Washington'];
  
  const content = `Breaking: New developments in ${topics[Math.floor(Math.random() * topics.length)]} analysis show significant trends. #politics #data`;
  
  return {
    id: generateId(),
    content,
    author: authors[Math.floor(Math.random() * authors.length)],
    timestamp: new Date(Date.now() - Math.random() * 3600000),
    likes: Math.floor(Math.random() * 1000),
    retweets: Math.floor(Math.random() * 500),
    replies: Math.floor(Math.random() * 200),
    hashtags: ['#politics', '#data', '#analysis'],
    mentions: [],
    verified: Math.random() > 0.7,
    location: locations[Math.floor(Math.random() * locations.length)],
  };
};

const convertGeminiResultToSentimentResult = (tweet: Tweet, analysis: SentimentAnalysisResult): SentimentResult => {
  return {
    id: generateId(),
    tweet_id: tweet.id,
    sentiment: analysis.sentiment,
    confidence: analysis.confidence,
    emotion_scores: analysis.emotion_scores,
    model_version: 'gemini-1.5-flash',
    processed_at: new Date(),
  };
};

export const useSentimentStore = create<SentimentState>((set, get) => ({
  tweets: [],
  sentiments: [],
  topics: [],
  chartData: [],
  isLoading: false,
  error: null,
  lastUpdate: null,

  addTweet: async (tweet: Tweet) => {
    try {
      const analysis = await geminiService.analyzeSentiment(tweet.content);
      const sentiment = convertGeminiResultToSentimentResult(tweet, analysis);
      set(state => ({
        tweets: [tweet, ...state.tweets].slice(0, 100), // Keep only latest 100
        sentiments: [sentiment, ...state.sentiments].slice(0, 100),
      }));
    } catch (error) {
      console.error('Error analyzing sentiment for tweet:', error);
      // Fallback to mock sentiment
      const sentiment = {
        id: generateId(),
        tweet_id: tweet.id,
        sentiment: 'neutral' as const,
        confidence: 0.5,
        emotion_scores: {
          joy: 0,
          anger: 0,
          fear: 0,
          sadness: 0,
          surprise: 0,
        },
        model_version: 'fallback',
        processed_at: new Date(),
      };
      set(state => ({
        tweets: [tweet, ...state.tweets].slice(0, 100),
        sentiments: [sentiment, ...state.sentiments].slice(0, 100),
      }));
    }
  },

  addSentiment: (sentiment: SentimentResult) => {
    set(state => ({
      sentiments: [sentiment, ...state.sentiments],
    }));
  },

  updateTrendingTopics: (topics: TrendingTopic[]) => {
    set({ topics });
  },

  refreshData: async () => {
    set({ isLoading: true, error: null });

    try {
      // Fetch real tweets from Twitter API
      const searchQueries = ['politics', 'election', 'policy', 'government', 'democracy'];
      const randomQuery = searchQueries[Math.floor(Math.random() * searchQueries.length)];

      const newTweets = await twitterService.searchTweets(randomQuery, 15);

      // Analyze sentiments using Gemini AI
      const tweetTexts = newTweets.map(tweet => tweet.content);
      const sentimentResults = await geminiService.analyzeBatch(tweetTexts);

      // Convert Gemini results to our SentimentResult format
      const newSentiments: SentimentResult[] = sentimentResults.map((result, index) => ({
        id: generateId(),
        tweet_id: newTweets[index].id,
        sentiment: result.sentiment,
        confidence: result.confidence,
        emotion_scores: result.emotion_scores,
        model_version: 'gemini-1.5-flash',
        processed_at: new Date(),
      }));

      // Fetch trending topics from Twitter
      const topics = await twitterService.getTrendingTopics();

      // Generate chart data based on real sentiment analysis
      const chartData: ChartDataPoint[] = [];
      for (let i = 23; i >= 0; i--) {
        const timestamp = new Date(Date.now() - i * 3600000).toISOString();

        // Use real sentiment distribution for recent data, mock for older data
        let positive, negative, neutral;
        if (i === 0) {
          // Current hour - use real data
          const sentimentCounts = newSentiments.reduce(
            (acc, sentiment) => {
              acc[sentiment.sentiment]++;
              return acc;
            },
            { positive: 0, negative: 0, neutral: 0 }
          );
          positive = sentimentCounts.positive;
          negative = sentimentCounts.negative;
          neutral = sentimentCounts.neutral;
        } else {
          // Historical data - generate realistic numbers
          positive = Math.floor(Math.random() * 50) + 20;
          negative = Math.floor(Math.random() * 30) + 10;
          neutral = Math.floor(Math.random() * 40) + 15;
        }

        chartData.push({
          timestamp,
          positive,
          negative,
          neutral,
          total: positive + negative + neutral,
        });
      }

      set(state => ({
        tweets: [...newTweets, ...state.tweets].slice(0, 100),
        sentiments: [...newSentiments, ...state.sentiments].slice(0, 100),
        topics,
        chartData,
        lastUpdate: new Date(),
      }));

    } catch (error) {
      console.error('Error refreshing data:', error);
      set({ error: 'Failed to refresh data. Using cached data.' });

      // Fallback to mock data if API fails
      const newTweets = Array.from({ length: 10 }, generateMockTweet);

      // Analyze sentiments using Gemini API for fallback
      const analyses = await geminiService.analyzeBatch(newTweets.map(t => t.content));
      const newSentiments = newTweets.map((tweet, idx) => convertGeminiResultToSentimentResult(tweet, analyses[idx]));

      const topics: TrendingTopic[] = [
        {
          id: generateId(),
          topic: 'Election Results',
          volume: 15420,
          sentiment_breakdown: { positive: 0.45, negative: 0.35, neutral: 0.20 },
          trend_velocity: 2.3,
          geographic_distribution: { 'US': 0.6, 'UK': 0.2, 'Canada': 0.1, 'Other': 0.1 },
          related_hashtags: ['#election', '#vote', '#results'],
          created_at: new Date(),
        },
        {
          id: generateId(),
          topic: 'Policy Reform',
          volume: 8950,
          sentiment_breakdown: { positive: 0.55, negative: 0.25, neutral: 0.20 },
          trend_velocity: 1.8,
          geographic_distribution: { 'US': 0.7, 'EU': 0.2, 'Other': 0.1 },
          related_hashtags: ['#policy', '#reform', '#change'],
          created_at: new Date(),
        },
      ];

      set(state => ({
        tweets: [...newTweets, ...state.tweets].slice(0, 100),
        sentiments: [...newSentiments, ...state.sentiments].slice(0, 100),
        topics,
        lastUpdate: new Date(),
      }));
    } finally {
      set({ isLoading: false });
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));

// Auto-refresh data every 30 seconds
setInterval(() => {
  const store = useSentimentStore.getState();
  if (!store.isLoading) {
    store.refreshData();
  }
}, 30000);
