// server/src/services/voice/sarvamService.js
import axios from 'axios';
import FormData from 'form-data';
import dotenv from 'dotenv';

dotenv.config();

const SARVAM_API_BASE = 'https://api.sarvam.ai';
const SARVAM_API_KEY = process.env.SARVAM_API_KEY;

class SarvamService {
  
  constructor() {
    this.headers = {
      'api-subscription-key': SARVAM_API_KEY
    };
  }

  // Speech-to-Text (STT) - Convert voice to text
  async speechToText(audioBuffer, language = 'hi-IN') {
    try {
      // Sarvam only supports Indian languages, not English
      // If English is requested, default to Hindi
      const supportedLanguage = language === 'en-IN' ? 'hi-IN' : language;
      
      console.log(`🎤 Converting speech to text (${supportedLanguage})...`);
      
      const formData = new FormData();
      formData.append('file', audioBuffer, {
        filename: 'audio.wav',
        contentType: 'audio/wav'
      });
      formData.append('language_code', supportedLanguage);
      formData.append('model', 'saarika:v1');

      const response = await axios.post(
        `${SARVAM_API_BASE}/speech-to-text`,
        formData,
        {
          headers: {
            ...this.headers,
            ...formData.getHeaders()
          }
        }
      );

      console.log('✅ Speech-to-text successful');

      return {
        transcript: response.data.transcript,
        language: supportedLanguage,
        confidence: response.data.confidence || 1.0
      };
    } catch (error) {
      console.error('Sarvam STT Error:', error.response?.data || error.message);
      throw new Error('Failed to convert speech to text');
    }
  }

  // Text-to-Speech (TTS) - Convert text to voice
  async textToSpeech(text, language = 'hi-IN', speaker = 'meera') {
    try {
      const response = await axios.post(
        `${SARVAM_API_BASE}/text-to-speech`,
        {
          inputs: [text],
          target_language_code: language,
          speaker: speaker,
          pitch: 0,
          pace: 1.0,
          loudness: 1.5,
          speech_sample_rate: 8000,
          enable_preprocessing: true,
          model: 'bulbul:v1'
        },
        {
          headers: {
            ...this.headers,
            'Content-Type': 'application/json'
          },
          responseType: 'arraybuffer'
        }
      );

      return {
        audioBuffer: response.data,
        contentType: 'audio/wav'
      };
    } catch (error) {
      console.error('Sarvam TTS Error:', error.response?.data || error.message);
      throw new Error('Failed to convert text to speech');
    }
  }

  // Translate text between languages
  async translate(text, sourceLanguage, targetLanguage) {
    try {
      const response = await axios.post(
        `${SARVAM_API_BASE}/translate`,
        {
          input: text,
          source_language_code: sourceLanguage,
          target_language_code: targetLanguage,
          speaker_gender: 'Male',
          mode: 'formal',
          model: 'mayura:v1',
          enable_preprocessing: true
        },
        {
          headers: {
            ...this.headers,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data.translated_text;
    } catch (error) {
      console.error('Sarvam Translation Error:', error.response?.data || error.message);
      throw new Error('Failed to translate text');
    }
  }

  // Get supported languages (only Indian languages, not English)
  getSupportedLanguages() {
    return {
      'hi-IN': { name: 'Hindi', native: 'हिंदी' },
      'ta-IN': { name: 'Tamil', native: 'தமிழ்' },
      'te-IN': { name: 'Telugu', native: 'తెలుగు' },
      'mr-IN': { name: 'Marathi', native: 'मराठी' },
      'bn-IN': { name: 'Bengali', native: 'বাংলা' },
      'gu-IN': { name: 'Gujarati', native: 'ગુજરાતી' },
      'kn-IN': { name: 'Kannada', native: 'ಕನ್ನಡ' },
      'ml-IN': { name: 'Malayalam', native: 'മലയാളം' },
      'pa-IN': { name: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
      'or-IN': { name: 'Odia', native: 'ଓଡ଼ିଆ' }
    };
  }

  // Map language codes (default to Hindi for English)
  mapLanguageCode(shortCode) {
    const languageMap = {
      'en': 'hi-IN', // English not supported, default to Hindi
      'hi': 'hi-IN',
      'ta': 'ta-IN',
      'te': 'te-IN',
      'mr': 'mr-IN',
      'bn': 'bn-IN',
      'gu': 'gu-IN',
      'kn': 'kn-IN',
      'ml': 'ml-IN',
      'pa': 'pa-IN',
      'or': 'or-IN'
    };
    return languageMap[shortCode] || 'hi-IN';
  }

  // Get available speakers for TTS
  getSpeakers(language) {
    const speakers = {
      'hi-IN': ['meera', 'arvind', 'isha'],
      'ta-IN': ['meera', 'arvind'],
      'te-IN': ['meera', 'arvind'],
      'en-IN': ['meera', 'arvind'],
      'default': ['meera']
    };
    return speakers[language] || speakers['default'];
  }
}

export default new SarvamService();