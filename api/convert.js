// Vercel serverless function — endpoint: /api/convert
import { convertToMarkdown } from '../lib/converter.js';

export const config = {
  api: {
    bodyParser: { sizeLimit: '25mb' }
  },
  maxDuration: 60
};

export default async function handler(req, res) {
  // CORS (utile se vuoi consumare l'API da altri domini)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { fileData, mediaType, options } = req.body || {};
    const result = await convertToMarkdown({
      fileData,
      mediaType,
      options,
      apiKey: process.env.ANTHROPIC_API_KEY
    });
    return res.status(200).json(result);
  } catch (err) {
    const status = err.status || 500;
    return res.status(status).json({ error: err.message || 'Errore sconosciuto' });
  }
}
