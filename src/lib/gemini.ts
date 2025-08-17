import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config/env';

console.log('🔧 Initializing Gemini AI with key:', config.GEMINI_API_KEY ? '✅ Set' : '❌ Missing');

const genAI = new GoogleGenerativeAI(config.GEMINI_API_KEY);

export const generateAIResponse = async (prompt: string): Promise<string> => {
  try {
    console.log('🔧 Generating AI response for:', prompt);
    console.log('🔧 Using Gemini API Key:', config.GEMINI_API_KEY ? '✅ Set' : '❌ Missing');
    
    if (!config.GEMINI_API_KEY) {
      throw new Error('Gemini API key is missing');
    }
    
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    console.log('🔧 Sending request to Gemini...');
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log('✅ AI Response generated successfully');
    console.log('🔧 Response length:', text.length);
    return text || 'Sorry, I could not generate a response.';
  } catch (error) {
    console.error('❌ Error generating AI response:', error);
    
    // More specific error messages
    if (error instanceof Error) {
      if (error.message.includes('API_KEY') || error.message.includes('key')) {
        console.error('❌ API Key error detected');
        return 'Sorry, there is an issue with the AI service configuration. Please check the API key.';
      } else if (error.message.includes('quota') || error.message.includes('limit')) {
        console.error('❌ Quota error detected');
        return 'Sorry, the AI service is currently at capacity. Please try again later.';
      } else if (error.message.includes('network') || error.message.includes('fetch')) {
        console.error('❌ Network error detected');
        return 'Sorry, there was a network error. Please check your connection and try again.';
      } else if (error.message.includes('model')) {
        console.error('❌ Model error detected');
        return 'Sorry, there was an issue with the AI model. Please try again.';
      }
    }
    
    console.error('❌ Unknown error type:', error);
    return 'Sorry, I encountered an error while processing your request. Please try again.';
  }
};