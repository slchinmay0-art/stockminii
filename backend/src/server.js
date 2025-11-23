require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const axios = require('axios');
const { WebSocketServer, WebSocket } = require('ws');
const http = require('http');
const TelegramBot = require('node-telegram-bot-api');
const angelOne = require('./services/angelOne');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

const apiLimiter = rateLimit({ windowMs: 60_000, max: 120 });
app.use('/api/', apiLimiter);

const PORT = process.env.PORT || 5002;
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

// Initialize Angel One
angelOne.initAngelOne().then(success => {
  if (success) console.log('Angel One Service Initialized');
});

// Initialize Telegram Bot
let telegramBot = null;
if (TELEGRAM_BOT_TOKEN) {
  try {
    telegramBot = new TelegramBot(TELEGRAM_BOT_TOKEN, { polling: true });
    console.log('Telegram Bot initialized successfully');
  } catch (error) {
    console.error('Failed to initialize Telegram Bot:', error.message);
  }
}

// Health Check
app.get('/health', (req, res) => res.json({ ok: true }));

// --- API Endpoints ---

// Stocks Search (Angel One)
app.get('/api/stocks', async (req, res) => {
  const { q } = req.query;
  try {
    const results = await angelOne.searchStocks(q || '');
    res.json({ data: results });
  } catch (err) {
    console.error('Search error:', err.message);
    res.status(500).json({ error: 'Failed to search stocks' });
  }
});

// Quote (Angel One)
app.get('/api/quote', async (req, res) => {
  const { symbol } = req.query;
  if (!symbol) return res.status(400).json({ error: 'symbol required' });
  try {
    const data = await angelOne.getQuote(symbol);
    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch quote' });
  }
});

// Historical Data (Mock/Simulated based on Quote)
app.get('/api/historical', async (req, res) => {
  const { symbol } = req.query;
  try {
    const quote = await angelOne.getQuote(symbol);
    const basePrice = quote.c || 2500;

    const now = Math.floor(Date.now() / 1000);
    const points = 200;
    const data = Array.from({ length: points }, (_, i) => {
      const t = now - (points - i) * 86400;
      // Generate realistic-looking candles around the base price
      const volatility = basePrice * 0.02;
      const trend = Math.sin(i / 20) * (basePrice * 0.05);

      const o = basePrice + trend + (Math.random() - 0.5) * volatility;
      const c = o + (Math.random() - 0.5) * (volatility * 0.5);
      const h = Math.max(o, c) + Math.random() * (volatility * 0.2);
      const l = Math.min(o, c) - Math.random() * (volatility * 0.2);
      const v = 100000 + Math.random() * 50000;

      return { t, o, h, l, c, v };
    });
    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch historical' });
  }
});

// News (Mock)
app.get('/api/news', async (req, res) => {
  res.json({
    data: [
      { headline: 'Market hits all-time high driven by tech rally', datetime: Date.now() / 1000, summary: 'Sensex and Nifty scaled new peaks today...', source: 'MarketNews' },
      { headline: 'Quarterly results exceed expectations', datetime: Date.now() / 1000 - 3600, summary: 'Major IT giants reported strong growth...', source: 'BizDaily' },
      { headline: 'Global cues remain positive', datetime: Date.now() / 1000 - 7200, summary: 'Asian markets opened in green following US trends...', source: 'GlobalTrade' }
    ]
  });
});

// Predict (ML Proxy with Fallback)
app.post('/api/predict', async (req, res) => {
  try {
    const resp = await axios.post(process.env.ML_URL || 'http://localhost:8001/predict', req.body, { timeout: 2000 });
    res.json(resp.data);
  } catch (err) {
    console.warn('ML Service unavailable, using internal fallback');
    const { symbol = 'UNKNOWN', timeframe = '1d' } = req.body;
    const rng = Math.random();
    const signal = rng > 0.6 ? 'buy' : rng > 0.3 ? 'sell' : 'hold';
    const confidence = 0.6 + (Math.random() * 0.3);
    const price = 2500 + (Math.random() * 100 - 50);

    res.json({
      symbol: symbol.toUpperCase(),
      timeframe,
      predicted_price: parseFloat(price.toFixed(2)),
      confidence: parseFloat(confidence.toFixed(2)),
      signal,
      explanation: `(Fallback) AI analysis for ${symbol} suggests ${signal.toUpperCase()}.`,
      markers: [{ time: Math.floor(Date.now() / 1000), type: signal }]
    });
  }
});

// Disclaimer
app.get('/api/disclaimer', (req, res) => {
  res.json({ message: 'Not financial advice; backtest before trading; trading involves risk.' });
});

// --- Telegram Integration ---

app.get('/api/telegram/signals', async (req, res) => {
  const now = Date.now();
  // Mock Signals
  const signals = [
    { id: '1', symbol: 'RELIANCE', action: 'BUY', price: 2450.0, timestamp: now - 300000, confidence: 88, source: 'Channel A' },
    { id: '2', symbol: 'TCS', action: 'SELL', price: 3500.0, timestamp: now - 900000, confidence: 92, source: 'Channel B' },
    { id: '3', symbol: 'INFY', action: 'HOLD', price: 1400.0, timestamp: now - 1800000, confidence: 75, source: 'Channel A' }
  ];
  res.json({ data: signals });
});

app.get('/api/telegram/index', async (req, res) => {
  const now = Date.now();
  res.json({
    data: [
      { index: 'NIFTY', value: 19800, change: 120, changePercent: 0.6, timestamp: now },
      { index: 'BANKNIFTY', value: 44500, change: -50, changePercent: -0.1, timestamp: now }
    ]
  });
});

// --- Server & WebSocket ---

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws/live' });

// Simulated Live Feed
wss.on('connection', (ws) => {
  ws.on('message', (msg) => {
    try {
      const { type, symbol } = JSON.parse(msg);
      if (type === 'subscribe') {
        ws.subscribedSymbol = symbol;
      }
    } catch (e) { }
  });
});

// Broadcast simulated ticks
setInterval(async () => {
  wss.clients.forEach(async (ws) => {
    if (ws.readyState === WebSocket.OPEN && ws.subscribedSymbol) {
      try {
        // Fetch real quote if possible, else mock
        const quote = await angelOne.getQuote(ws.subscribedSymbol);
        const price = quote.c;
        // Add tiny noise to simulate "live" tick
        const livePrice = price + (Math.random() - 0.5) * (price * 0.0005);

        ws.send(JSON.stringify({
          type: 'tick',
          symbol: ws.subscribedSymbol,
          price: livePrice,
          ts: Date.now()
        }));
      } catch (e) { }
    }
  });
}, 1000);

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Backend listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
