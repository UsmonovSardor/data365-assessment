const axios = require('axios');
const FormData = require('form-data');

async function transcribeAudio(audioBuffer, format = 'ogg') {
  const formData = new FormData();
  formData.append('file', audioBuffer, {
    filename: `audio.${format}`,
    contentType: format === 'ogg' ? 'audio/ogg' : 'audio/mpeg',
  });
  formData.append('model', 'whisper-1');
  formData.append('language', 'uz');
  formData.append('response_format', 'text');

  const response = await axios.post('https://api.openai.com/v1/audio/transcriptions', formData, {
    headers: {
      ...formData.getHeaders(),
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    timeout: 60000,
  });

  return response.data.trim();
}

module.exports = { transcribeAudio };
