// Netlify serverless function — endpoint mappato a /api/convert via netlify.toml
import { convertToMarkdown } from '../../lib/converter.js';

export const handler = async (event) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: corsHeaders, body: '' };
  }
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers: corsHeaders, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  try {
    const { fileData, mediaType, options } = JSON.parse(event.body || '{}');
    const result = await convertToMarkdown({
      fileData,
      mediaType,
      options,
      apiKey: process.env.ANTHROPIC_API_KEY
    });
    return { statusCode: 200, headers: corsHeaders, body: JSON.stringify(result) };
  } catch (err) {
    const status = err.status || 500;
    return { statusCode: status, headers: corsHeaders, body: JSON.stringify({ error: err.message || 'Errore sconosciuto' }) };
  }
};
