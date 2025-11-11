import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize the Gemini API
const genAI = new GoogleGenerativeAI('AIzaSyBqcoOdlCkJ8IzsDOobRzryFvG_xwQxF9Q');

export interface SentimentAnalysisResult {
  sentiment: 'positive' | 'negative' | 'neutral';
  confidence: number;
  emotion_scores: {
    joy: number;
    anger: number;
    fear: number;
    sadness: number;
    surprise: number;
  };
  topics: string[];
  key_phrases: string[];
}

export class GeminiService {
  private model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  async analyzeSentiment(text: string): Promise<SentimentAnalysisResult> {
    try {
      const prompt = `
        Analyze the sentiment of the following tweet text. Consider the emotional tone, language used, and context. Return a JSON response with the following structure:
        {
          "sentiment": "positive" | "negative" | "neutral",
          "confidence": number (0-1),
          "emotion_scores": {
            "joy": number (0-1),
            "anger": number (0-1),
            "fear": number (0-1),
            "sadness": number (0-1),
            "surprise": number (0-1)
          },
          "topics": ["topic1", "topic2", ...],
          "key_phrases": ["phrase1", "phrase2", ...]
        }

        Text to analyze: "${text}"

        Examples:
        - Positive: "Amazing new policy! This will really help our community. Love this initiative! #progress"
        - Negative: "This is terrible policy. Complete disaster, will hurt everyone. Hate this decision. #fail"
        - Neutral: "New policy announced today. Details to be discussed in upcoming meeting."

        Rules:
        - Sentiment should be exactly one of: "positive", "negative", "neutral"
        - Look for emotional words, exclamation points, emojis, and strong opinions
        - Positive: enthusiastic, supportive, happy, optimistic language
        - Negative: critical, angry, disappointed, pessimistic language
        - Neutral: factual, objective, informative without strong emotion
        - Confidence should be a number between 0 and 1 (higher for clear emotional language)
        - Emotion scores should sum to approximately 1.0
        - Topics should be key themes or subjects mentioned
        - Key phrases should be important quotes or statements
        - Be objective and accurate in your analysis
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const textResponse = response.text();

      // Clean the response text (remove markdown formatting if present)
      const cleanText = textResponse.replace(/```json\n?|\n?```/g, '').trim();

      try {
        const parsedResult = JSON.parse(cleanText);

        // Validate the response structure
        if (!parsedResult.sentiment || !['positive', 'negative', 'neutral'].includes(parsedResult.sentiment)) {
          throw new Error('Invalid sentiment value');
        }

        return {
          sentiment: parsedResult.sentiment,
          confidence: Math.max(0, Math.min(1, parsedResult.confidence || 0.5)),
          emotion_scores: {
            joy: parsedResult.emotion_scores?.joy || 0,
            anger: parsedResult.emotion_scores?.anger || 0,
            fear: parsedResult.emotion_scores?.fear || 0,
            sadness: parsedResult.emotion_scores?.sadness || 0,
            surprise: parsedResult.emotion_scores?.surprise || 0,
          },
          topics: Array.isArray(parsedResult.topics) ? parsedResult.topics : [],
          key_phrases: Array.isArray(parsedResult.key_phrases) ? parsedResult.key_phrases : [],
        };
      } catch (parseError) {
        console.error('Failed to parse Gemini response:', parseError);
        console.error('Raw response:', textResponse);

        // Fallback to basic analysis
        return this.fallbackAnalysis(text);
      }
    } catch (error) {
      console.error('Gemini API error:', error);
      return this.fallbackAnalysis(text);
    }
  }

  private fallbackAnalysis(text: string): SentimentAnalysisResult {
    // Simple fallback analysis based on keywords
    const lowerText = text.toLowerCase();

    let sentiment: 'positive' | 'negative' | 'neutral' = 'neutral';
    let confidence = 0.5;

    const positiveWords = ['good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'love', 'like', 'best', 'support', 'agree', 'excited', 'happy', 'proud', 'success', 'win', 'victory', 'progress', 'improve', 'benefit', 'helpful', 'brilliant', 'outstanding', 'superb', 'marvelous', 'delightful', 'pleased', 'thrilled', 'awesome', 'perfect', 'ideal', 'favorable', 'promising', 'hopeful', 'optimistic'];
    const negativeWords = ['bad', 'terrible', 'awful', 'hate', 'worst', 'disagree', 'against', 'oppose', 'fail', 'wrong', 'disappointed', 'angry', 'frustrated', 'sad', 'upset', 'annoyed', 'irritated', 'furious', 'outraged', 'disgusted', 'horrible', 'dreadful', 'atrocious', 'abysmal', 'pathetic', 'lousy', 'sucks', 'stupid', 'idiotic', 'ridiculous', 'absurd', 'nonsense', 'crap', 'garbage', 'trash'];

    const positiveCount = positiveWords.reduce((count, word) => count + (lowerText.includes(word) ? 1 : 0), 0);
    const negativeCount = negativeWords.reduce((count, word) => count + (lowerText.includes(word) ? 1 : 0), 0);

    if (positiveCount > negativeCount) {
      sentiment = 'positive';
      confidence = 0.7;
    } else if (negativeCount > positiveCount) {
      sentiment = 'negative';
      confidence = 0.7;
    }

    return {
      sentiment,
      confidence,
      emotion_scores: {
        joy: sentiment === 'positive' ? 0.4 : 0.1,
        anger: sentiment === 'negative' ? 0.4 : 0.1,
        fear: 0.1,
        sadness: sentiment === 'negative' ? 0.3 : 0.1,
        surprise: 0.1,
      },
      topics: ['general'],
      key_phrases: [text.length > 50 ? text.substring(0, 50) + '...' : text],
    };
  }

  async analyzeBatch(texts: string[]): Promise<SentimentAnalysisResult[]> {
    const results: SentimentAnalysisResult[] = [];

    // Process in batches to avoid rate limits
    const batchSize = 5;
    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);
      const batchPromises = batch.map(text => this.analyzeSentiment(text));
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);

      // Small delay between batches
      if (i + batchSize < texts.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    return results;
  }

  async extractTopics(texts: string[]): Promise<string[]> {
    try {
      const combinedText = texts.join(' ').substring(0, 2000); // Limit text length

      const prompt = `
        Extract the main topics and themes from the following text. Return a JSON array of topic strings.

        Text: "${combinedText}"

        Rules:
        - Return only a JSON array of strings
        - Each topic should be 2-4 words maximum
        - Focus on political, social, or economic themes
        - Limit to top 10 most relevant topics
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const textResponse = response.text();

      const cleanText = textResponse.replace(/```json\n?|\n?```/g, '').trim();

      try {
        const topics = JSON.parse(cleanText);
        return Array.isArray(topics) ? topics.slice(0, 10) : [];
      } catch {
        return ['politics', 'social issues', 'economy'];
      }
    } catch (error) {
      console.error('Topic extraction error:', error);
      return ['politics', 'social issues', 'economy'];
    }
  }
}

// Export singleton instance
export const geminiService = new GeminiService();
