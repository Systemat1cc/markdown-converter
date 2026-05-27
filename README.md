# → Markdown — Image & PDF to Markdown Converter

App web che converte immagini e PDF in Markdown rigoroso usando Claude vision.

## Stack

- **Frontend**: HTML/CSS/JS vanilla (zero build step)
- **Backend**: Una sola serverless function che fa da proxy verso `api.anthropic.com` (così l'API key resta segreta lato server)
- **Compatibile con**: Vercel **e** Netlify nativamente

## Struttura

```
markdown-converter/
├── api/
│   └── convert.js          # Serverless function (Vercel format, funziona anche su Netlify)
├── public/
│   └── index.html          # Frontend (UI completa)
├── netlify.toml            # Config Netlify (redirect /api → functions)
├── vercel.json             # Config Vercel
├── package.json
└── README.md
```

## Deploy su Vercel (consigliato, più semplice)

1. Crea un repo GitHub con questo progetto.
2. Vai su [vercel.com](https://vercel.com) → "Add New Project" → importa il repo.
3. Nelle **Environment Variables** aggiungi:
   - `ANTHROPIC_API_KEY` = la tua chiave (la prendi da [console.anthropic.com](https://console.anthropic.com/settings/keys))
4. Deploy. Fine.

L'URL pubblico sarà tipo `https://markdown-converter-tuo.vercel.app`.

## Deploy su Netlify

1. Crea un repo GitHub con questo progetto.
2. Vai su [netlify.com](https://netlify.com) → "Add new site" → importa il repo.
3. Nelle **Site settings → Environment variables** aggiungi:
   - `ANTHROPIC_API_KEY` = la tua chiave
4. Deploy. Fine.

Il file `netlify.toml` reindirizza automaticamente `/api/convert` alla function.

## Sviluppo locale

```bash
# Con Vercel CLI
npm install -g vercel
vercel dev

# Con Netlify CLI
npm install -g netlify-cli
netlify dev
```

Poi vai su `http://localhost:3000` (Vercel) o `http://localhost:8888` (Netlify).

Crea un file `.env` (o `.env.local` per Vercel) con:

```
ANTHROPIC_API_KEY=sk-ant-...
```

## Costi

Ogni conversione costa una chiamata a Claude Sonnet 4. Indicativamente:
- Un'immagine media: 0.005–0.02 USD
- Un PDF di 1 pagina: 0.01–0.04 USD
- Un PDF di 10 pagine: 0.10–0.40 USD

Vedi prezzi attuali: [anthropic.com/pricing](https://www.anthropic.com/pricing)

## Sicurezza

- L'API key è **solo lato server** (variabile d'ambiente), mai nel codice frontend.
- Se pubblichi l'URL, chiunque potrà usarlo e consumerà la tua quota: aggiungi auth (Vercel/Netlify Identity) o un rate limit se necessario.
