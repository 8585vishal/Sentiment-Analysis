import React, { useEffect } from 'react';
import { Heart, MessageCircle, Repeat2, MapPin, CheckCircle } from 'lucide-react';
import { useSentimentStore } from '../store/sentiment-store';
import { formatNumber, timeAgo, getSentimentColor } from '../lib/utils';

export function TweetFeed() {
  const { tweets, sentiments } = useSentimentStore();

  const getTweetSentiment = (tweetId: string) => {
    return sentiments.find(s => s.tweet_id === tweetId);
  };

  const SentimentBadge = ({ sentiment, confidence }: { sentiment: string; confidence: number }) => (
    <div 
      className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
      style={{
        backgroundColor: getSentimentColor(sentiment) + '20',
        color: getSentimentColor(sentiment),
        border: `1px solid ${getSentimentColor(sentiment)}40`,
      }}
    >
      {sentiment} ({Math.round(confidence * 100)}%)
    </div>
  );

  return (
    <div className="w-full bg-white rounded-lg shadow-sm border">
      <div className="p-4 border-b">
        <h3 className="text-lg font-semibold text-gray-900">Live Tweet Feed</h3>
        <p className="text-sm text-gray-600">Real-time political discourse with sentiment analysis</p>
      </div>
      
      <div className="max-h-96 overflow-y-auto">
        {tweets.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-gray-400 mb-2">📡</div>
            <p className="text-gray-600">Waiting for real-time tweets...</p>
          </div>
        ) : (
          <div className="divide-y">
            {tweets.slice(0, 10).map((tweet) => {
              const sentiment = getTweetSentiment(tweet.id);
              return (
                <div key={tweet.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                      {tweet.author.substring(1, 3).toUpperCase()}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-medium text-gray-900 truncate">
                          {tweet.author}
                        </span>
                        {tweet.verified && (
                          <CheckCircle className="w-4 h-4 text-blue-500" />
                        )}
                        <span className="text-sm text-gray-500">
                          {timeAgo(tweet.timestamp)}
                        </span>
                        {tweet.location && (
                          <div className="flex items-center text-xs text-gray-400">
                            <MapPin className="w-3 h-3 mr-1" />
                            {tweet.location}
                          </div>
                        )}
                      </div>
                      
                      <p className="text-sm text-gray-700 mb-2 leading-relaxed">
                        {tweet.content}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 text-gray-500">
                          <div className="flex items-center space-x-1 text-xs">
                            <MessageCircle className="w-4 h-4" />
                            <span>{formatNumber(tweet.replies)}</span>
                          </div>
                          <div className="flex items-center space-x-1 text-xs">
                            <Repeat2 className="w-4 h-4" />
                            <span>{formatNumber(tweet.retweets)}</span>
                          </div>
                          <div className="flex items-center space-x-1 text-xs">
                            <Heart className="w-4 h-4" />
                            <span>{formatNumber(tweet.likes)}</span>
                          </div>
                        </div>
                        
                        {sentiment && (
                          <SentimentBadge 
                            sentiment={sentiment.sentiment} 
                            confidence={sentiment.confidence} 
                          />
                        )}
                      </div>
                      
                      {tweet.hashtags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {tweet.hashtags.map((hashtag, idx) => (
                            <span 
                              key={idx}
                              className="text-xs text-blue-600 hover:text-blue-800 cursor-pointer"
                            >
                              {hashtag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}