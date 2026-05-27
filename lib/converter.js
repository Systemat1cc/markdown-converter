// Logica condivisa tra Vercel e Netlify functions
// Costruisce il prompt e chiama l'API Anthropic

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-20250514';
const MAX_TOKENS = 8192;

export function buildSystemPrompt(options = {}) {
  const lines = [
    'Sei un sistema OCR e analizzatore di documenti ad altissima precisione.',
    'Converti il contenuto visivo del documento in Markdown perfettamente strutturato e leggibile.',
    '',
    'REGOLE FONDAMENTALI:',
    '- Trascrivi TUTTO il testo visibile rispettando la gerarchia (# ## ### per titoli)',
    '- Ordine di lettura: sinistra→destra, alto→basso, colonna per colonna',
    '- Preserva liste, indentazioni e formattazione semantica (grassetto, corsivo, ecc.)',
    '- Rispondi SOLO con il Markdown risultante, ZERO preamboli o spiegazioni'
  ];
  if (options.rigorous) {
    lines.push('- Modalità ULTRA-RIGOROSA: analizza ogni pixel. Recupera testo sbiadito, manoscritto, filigrane, note a margine, header, footer, didascalie, numeri di pagina, testo su sfondi colorati o pattern. Se un testo è incerto trascrivilo comunque tra [testo?] con punto interrogativo.');
  }
  if (options.tables) {
    lines.push('- Converti TUTTE le tabelle in tabelle Markdown standard (| col | col | con riga separatrice |---|---|). Mantieni allineamenti.');
  }
  if (options.code) {
    lines.push('- Rileva blocchi di codice, snippet, comandi shell, output terminale: wrappali in ```linguaggio ... ``` indicando il linguaggio se identificabile.');
  }
  if (options.metadata) {
    lines.push('- Aggiungi in cima un blocco YAML frontmatter (---) con: titolo, tipo_documento, data e autore se presenti, e qualsiasi metadato rilevabile.');
  }
  return lines.join('\n');
}

export async function convertToMarkdown({ fileData, mediaType, options, apiKey }) {
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY non configurata');
  if (!fileData || !mediaType) throw new Error('fileData e mediaType sono richiesti');

  const isPdf = mediaType === 'application/pdf';
  const isImage = mediaType.startsWith('image/');
  if (!isPdf && !isImage) throw new Error(`Tipo non supportato: ${mediaType}`);

  const mediaBlock = isPdf
    ? { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: fileData } }
    : { type: 'image', source: { type: 'base64', media_type: mediaType, data: fileData } };

  const body = {
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system: buildSystemPrompt(options),
    messages: [{
      role: 'user',
      content: [
        mediaBlock,
        { type: 'text', text: 'Converti questo documento in Markdown seguendo rigorosamente le regole sopra.' }
      ]
    }]
  };

  const resp = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify(body)
  });

  const data = await resp.json();
  if (!resp.ok) {
    const msg = data?.error?.message || `HTTP ${resp.status}`;
    const err = new Error(msg);
    err.status = resp.status;
    throw err;
  }

  const text = data.content?.find(b => b.type === 'text')?.text || '';
  return { markdown: text, usage: data.usage || null };
}
