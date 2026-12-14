import { asyncHandler, ApiError } from '../utils/apiError.js';
import { transcribeAudioBuffer, synthesizeSpeechChunks } from '../services/voiceService.js';

export const transcribe = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Audio file is required.');
  }
  const data = await transcribeAudioBuffer(
    req.file.buffer,
    req.file.originalname || 'audio.webm',
    req.file.mimetype || 'audio/webm'
  );
  res.status(200).json({ success: true, data });
});

export const speak = asyncHandler(async (req, res) => {
  const { text, voice } = req.body;
  if (!text || !text.trim()) {
    throw new ApiError(400, 'Text is required for speech synthesis.');
  }
  const data = await synthesizeSpeechChunks(text, voice);
  res.status(200).json({ success: true, data });
});
