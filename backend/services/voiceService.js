import config from '../config/env.js';
import { ApiError } from '../utils/apiError.js';

const GROQ_STT_MODEL = config.groqSttModel || 'whisper-large-v3-turbo';
const GROQ_TTS_MODEL = config.groqTtsModel || 'canopylabs/orpheus-v1-english';
const GROQ_TTS_VOICE = 'troy';
const MAX_TTS_CHARS = 200;

export const splitTextIntoTtsChunks = (text, maxChars = MAX_TTS_CHARS) => {
  const cleaned = (text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const sentences = cleaned.match(/[^.!?]+[.!?]*/g) || [cleaned];
  const chunks = [];
  let current = '';

  for (const rawSentence of sentences) {
    const sentence = rawSentence.trim();
    if (!sentence) continue;

    if (sentence.length > maxChars) {
      if (current) {
        chunks.push(current.trim());
        current = '';
      }
      const words = sentence.split(' ');
      let piece = '';
      for (const word of words) {
        if ((piece + ' ' + word).trim().length > maxChars) {
          if (piece) chunks.push(piece.trim());
          piece = word;
        } else {
          piece = (piece + ' ' + word).trim();
        }
      }
      if (piece) chunks.push(piece.trim());
      continue;
    }

    if ((current + ' ' + sentence).trim().length > maxChars) {
      if (current) chunks.push(current.trim());
      current = sentence;
    } else {
      current = (current + ' ' + sentence).trim();
    }
  }

  if (current) chunks.push(current.trim());
  return chunks;
};

export const transcribeAudioBuffer = async (buffer, originalName = 'answer.webm', mimeType = 'audio/webm') => {
  if (!config.groqApiKey || config.groqApiKey === 'your_groq_api_key') {
    throw new ApiError(
      503,
      'GROQ_API_KEY is not configured on the backend. Voice transcription is unavailable.'
    );
  }
  if (!buffer || buffer.length === 0) {
    throw new ApiError(400, 'No audio data received.');
  }

  const formData = new FormData();
  const blob = new Blob([buffer], { type: mimeType || 'audio/webm' });
  formData.append('file', blob, originalName);
  formData.append('model', GROQ_STT_MODEL);
  formData.append('language', 'en');
  formData.append('response_format', 'json');

  let response;
  try {
    response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.groqApiKey}`,
      },
      body: formData,
      signal: AbortSignal.timeout(25000),
    });
  } catch (err) {
    throw new ApiError(502, `Network error contacting Groq STT: ${err.message}`);
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new ApiError(
      response.status === 429 ? 429 : 502,
      `Groq STT failed (${response.status}): ${errText.slice(0, 200)}`
    );
  }

  const data = await response.json();
  return {
    transcript: (data.text || '').trim(),
    model: GROQ_STT_MODEL,
  };
};

export const synthesizeSpeechChunks = async (text, voice = GROQ_TTS_VOICE) => {
  if (!config.groqApiKey || config.groqApiKey === 'your_groq_api_key') {
    return {
      audioAvailable: false,
      fallbackReason: 'GROQ_API_KEY is not configured; using text-only interviewer fallback.',
      chunks: [],
    };
  }

  const textChunks = splitTextIntoTtsChunks(text, MAX_TTS_CHARS);
  if (textChunks.length === 0) {
    return { audioAvailable: false, fallbackReason: 'Empty text.', chunks: [] };
  }

  const audioChunks = [];

  try {
    for (const chunkText of textChunks) {
      const response = await fetch('https://api.groq.com/openai/v1/audio/speech', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.groqApiKey}`,
        },
        body: JSON.stringify({
          model: GROQ_TTS_MODEL,
          voice,
          input: chunkText,
          response_format: 'wav',
        }),
        signal: AbortSignal.timeout(20000),
      });

      if (!response.ok) {
        return {
          audioAvailable: false,
          fallbackReason: `Groq TTS returned ${response.status}; using text-only fallback.`,
          chunks: [],
        };
      }

      const arrayBuf = await response.arrayBuffer();
      const base64 = Buffer.from(arrayBuf).toString('base64');
      audioChunks.push({
        text: chunkText,
        mimeType: 'audio/wav',
        audioBase64: base64,
      });
    }

    return {
      audioAvailable: true,
      model: GROQ_TTS_MODEL,
      voice,
      chunks: audioChunks,
    };
  } catch (err) {
    return {
      audioAvailable: false,
      fallbackReason: `TTS error (${err.message}); using text-only fallback.`,
      chunks: [],
    };
  }
};
