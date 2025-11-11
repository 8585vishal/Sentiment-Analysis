export interface Tweet {
  id: string;
  content: string;
  author: string;
  timestamp: Date;
  likes: number;
  retweets: number;
  replies: number;
  hashtags: string[];
  mentions: string[];
  verified: boolean;
  location?: string;
}

export interface SentimentResult {
  id: string;
  tweet_id: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  confidence: number;
  emotion_scores: {
    joy: number;
    anger: number;
    fear: number;
    sadness: number;
    surprise: number;
  };
  model_version: string;
  processed_at: Date;
}

export interface TrendingTopic {
  id: string;
  topic: string;
  volume: number;
  sentiment_breakdown: {
    positive: number;
    negative: number;
    neutral: number;
  };
  trend_velocity: number;
  geographic_distribution: Record<string, number>;
  related_hashtags: string[];
  created_at: Date;
}

export interface AnalysisSession {
  id: string;
  user_id: string;
  session_name: string;
  tweets_processed: number;
  accuracy_score: number;
  processing_time_ms: number;
  data_quality_score: number;
  started_at: Date;
  completed_at?: Date;
}

export interface SentimentData {
  tweets: Tweet[];
  sentiments: SentimentResult[];
  topics: TrendingTopic[];
  sessions: AnalysisSession[];
}

export interface ChartDataPoint {
  timestamp: string;
  positive: number;
  negative: number;
  neutral: number;
  total: number;
}

export interface GeographicData {
  country: string;
  sentiment_score: number;
  tweet_count: number;
  coordinates?: [number, number];
}