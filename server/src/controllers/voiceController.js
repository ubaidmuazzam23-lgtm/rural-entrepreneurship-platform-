// server/src/controllers/voiceController.js
import sarvamService from '../services/voice/sarvamService.js';

class VoiceController {
  
  // Convert speech to text
  async speechToText(req, res) {
    try {
      const audioFile = req.file;
      const { language } = req.body;

      if (!audioFile) {
        return res.status(400).json({
          success: false,
          message: 'Audio file is required'
        });
      }

      const result = await sarvamService.speechToText(
        audioFile.buffer,
        sarvamService.mapLanguageCode(language || 'hi')
      );

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Speech to Text Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to convert speech to text',
        error: error.message
      });
    }
  }

  // Convert text to speech
  async textToSpeech(req, res) {
    try {
      const { text, language, speaker } = req.body;

      if (!text) {
        return res.status(400).json({
          success: false,
          message: 'Text is required'
        });
      }

      const result = await sarvamService.textToSpeech(
        text,
        sarvamService.mapLanguageCode(language || 'hi'),
        speaker || 'meera'
      );

      res.set({
        'Content-Type': result.contentType,
        'Content-Disposition': 'attachment; filename="audio.wav"'
      });

      res.send(result.audioBuffer);
    } catch (error) {
      console.error('Text to Speech Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to convert text to speech',
        error: error.message
      });
    }
  }

  // Translate text
  async translate(req, res) {
    try {
      const { text, sourceLanguage, targetLanguage } = req.body;

      if (!text || !targetLanguage) {
        return res.status(400).json({
          success: false,
          message: 'Text and target language are required'
        });
      }

      const translatedText = await sarvamService.translate(
        text,
        sarvamService.mapLanguageCode(sourceLanguage || 'en'),
        sarvamService.mapLanguageCode(targetLanguage)
      );

      res.status(200).json({
        success: true,
        data: {
          originalText: text,
          translatedText,
          sourceLanguage,
          targetLanguage
        }
      });
    } catch (error) {
      console.error('Translation Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to translate text',
        error: error.message
      });
    }
  }

  // Get supported languages
  async getSupportedLanguages(req, res) {
    try {
      const languages = sarvamService.getSupportedLanguages();

      res.status(200).json({
        success: true,
        data: languages
      });
    } catch (error) {
      console.error('Get Languages Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch supported languages',
        error: error.message
      });
    }
  }

  // Get available speakers
  async getSpeakers(req, res) {
    try {
      const { language } = req.query;
      const speakers = sarvamService.getSpeakers(
        sarvamService.mapLanguageCode(language || 'hi')
      );

      res.status(200).json({
        success: true,
        data: speakers
      });
    } catch (error) {
      console.error('Get Speakers Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch speakers',
        error: error.message
      });
    }
  }
}

export default new VoiceController();