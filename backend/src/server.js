import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import axios from 'axios';
import { WebSocketServer, WebSocket } from 'ws';
import http from 'http';
import fs from 'fs';
import path from 'path';
import TelegramBot from 'node-telegram-bot-api';

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

const apiLimiter = rateLimit({ windowMs: 60_000, max: 120 });
app.use('/api/', apiLimiter);

const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;
if (!FINNHUB_API_KEY) {
  console.warn('FINNHUB_API_KEY not set. Using demo mode for market data.');
}

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (!TELEGRAM_BOT_TOKEN) {
  console.warn('TELEGRAM_BOT_TOKEN not set. Telegram features disabled.');
}

const PORT = process.env.PORT || 4000;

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

// Health
app.get('/health', (req, res) => res.json({ ok: true }));

// Stocks list (placeholder: use provider in production)
app.get('/api/stocks', async (req, res) => {
  try {
    // This should query a licensed provider for NSE/BSE lists; demo returns a subset
    const demo = [
      { symbol: 'RELIANCE', name: 'Reliance Industries Limited', exchange: 'NSE' },
      { symbol: 'TCS', name: 'Tata Consultancy Services', exchange: 'NSE' },
      { symbol: 'INFY', name: 'Infosys Limited', exchange: 'NSE' },
      { symbol: 'HDFCBANK', name: 'HDFC Bank', exchange: 'NSE' }
    ];
    res.json({ data: demo });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stocks' });
  }
});

// Quote
app.get('/api/quote', async (req, res) => {
  const { symbol } = req.query;
  if (!symbol) return res.status(400).json({ error: 'symbol required' });
  try {
    if (!FINNHUB_API_KEY) {
      // demo quote
      return res.json({
        data: { c: 2500.5, d: 10.2, dp: 0.41, h: 2520, l: 2460, o: 2470, pc: 2490, t: Date.now() / 1000 }
      });
    }
    // Finnhub quote endpoint (note: ensure symbol mapping for Indian exchanges)
    const resp = await axios.get('https://finnhub.io/api/v1/quote', {
      params: { symbol, token: FINNHUB_API_KEY }
    });
    res.json({ data: resp.data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch quote' });
  }
});

// Historical candles
app.get('/api/historical', async (req, res) => {
  const { symbol, interval = 'D', limit = '200' } = req.query;
  if (!symbol) return res.status(400).json({ error: 'symbol required' });
  try {
    if (!FINNHUB_API_KEY) {
      // demo candles
      const now = Math.floor(Date.now() / 1000);
      const points = 200;
      const data = Array.from({ length: points }, (_, i) => {
        const t = now - (points - i) * 86400;
        const o = 2400 + Math.sin(i / 10) * 20;
        const c = o + (Math.random() - 0.5) * 20;
        const h = Math.max(o, c) + Math.random() * 10;
        const l = Math.min(o, c) - Math.random() * 10;
        const v = 1000000 + Math.random() * 500000;
        return { t, o, h, l, c, v };
      });
      return res.json({ data });
    }
    // Finnhub candles
    const now = Math.floor(Date.now() / 1000);
    const from = now - 60 * 60 * 24 * 365; // 1y
    const resp = await axios.get('https://finnhub.io/api/v1/stock/candle', {
      params: { symbol, resolution: interval, from, to: now, token: FINNHUB_API_KEY }
    });
    if (resp.data.s !== 'ok') return res.status(400).json({ error: 'Provider error', provider: resp.data });
    const mapped = resp.data.t.map((t, idx) => ({
      t,
      o: resp.data.o[idx],
      h: resp.data.h[idx],
      l: resp.data.l[idx],
      c: resp.data.c[idx],
      v: resp.data.v[idx]
    }));
    res.json({ data: mapped });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch historical' });
  }
});

// News
app.get('/api/news', async (req, res) => {
  const { symbol } = req.query;
  if (!symbol) return res.status(400).json({ error: 'symbol required' });
  try {
    if (!FINNHUB_API_KEY) {
      return res.json({ data: [{ headline: 'Demo news', datetime: Date.now() / 1000, summary: 'Demo summary', sentiment: 'neutral' }] });
    }
    // Using Finnhub company-news as placeholder
    const today = new Date();
    const from = new Date(today.getTime() - 7 * 86400000).toISOString().slice(0, 10);
    const to = today.toISOString().slice(0, 10);
    const resp = await axios.get('https://finnhub.io/api/v1/company-news', {
      params: { symbol, from, to, token: FINNHUB_API_KEY }
    });
    const data = (resp.data || []).map(n => ({
      headline: n.headline,
      url: n.url,
      datetime: n.datetime,
      source: n.source,
      summary: n.summary
    }));
    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch news' });
  }
});

// Predict proxy to ML service
app.post('/api/predict', async (req, res) => {
  try {
    const resp = await axios.post(process.env.ML_URL || 'http://localhost:8000/predict', req.body, { timeout: 15_000 });
    res.json(resp.data);
  } catch (err) {
    res.status(500).json({ error: 'Prediction service unavailable' });
  }
});

// Simple disclaimer
app.get('/api/disclaimer', (req, res) => {
  res.json({ message: 'Not financial advice; backtest before trading; trading involves risk.' });
});

// Telegram Signal Integration
app.get('/api/telegram/signals', async (req, res) => {
  try {
    if (!telegramBot) {
      return res.status(503).json({ error: 'Telegram Bot not initialized' });
    }
    
    // Get recent messages from signal channels
    const signals = await getTelegramSignals();
    res.json({ data: signals });
  } catch (error) {
    console.error('Error fetching Telegram signals:', error);
    res.status(500).json({ error: 'Failed to fetch signals' });
  }
});

// Telegram Index Data Integration
app.get('/api/telegram/index', async (req, res) => {
  try {
    if (!telegramBot) {
      return res.status(503).json({ error: 'Telegram Bot not initialized' });
    }
    
    // Get index data from Telegram channels
    const indexData = await getTelegramIndexData();
    res.json({ data: indexData });
  } catch (error) {
    console.error('Error fetching Telegram index data:', error);
    res.status(500).json({ error: 'Failed to fetch index data' });
  }
});

// Send signal to Telegram channel
app.post('/api/telegram/send-signal', async (req, res) => {
  try {
    if (!telegramBot) {
      return res.status(503).json({ error: 'Telegram Bot not initialized' });
    }
    
    const { chatId, message, symbol, action, price } = req.body;
    
    if (!chatId || !message) {
      return res.status(400).json({ error: 'chatId and message are required' });
    }
    
    const signalMessage = formatSignalMessage(symbol, action, price, message);
    await telegramBot.sendMessage(chatId, signalMessage, { parse_mode: 'HTML' });
    
    res.json({ success: true, message: 'Signal sent successfully' });
  } catch (error) {
    console.error('Error sending signal:', error);
    res.status(500).json({ error: 'Failed to send signal' });
  }
});

// Helper function to get Telegram signals
async function getTelegramSignals() {
  try {
    // This would typically fetch from specific signal channels
    // For demo purposes, returning mock data
    return [
      {
        id: '1',
        symbol: 'RELIANCE',
        action: 'BUY',
        price: 2500.50,
        timestamp: Date.now(),
        confidence: 85,
        source: 'telegram_signal_channel'
      },
      {
        id: '2',
        symbol: 'TCS',
        action: 'SELL',
        price: 3200.75,
        timestamp: Date.now() - 300000,
        confidence: 92,
        source: 'telegram_signal_channel'
      }
    ];
  } catch (error) {
    console.error('Error in getTelegramSignals:', error);
    return [];
  }
}

// Helper function to get Telegram index data
async function getTelegramIndexData() {
  try {
    // This would typically fetch from specific index channels
    // For demo purposes, returning mock data
    return [
      {
        index: 'NIFTY50',
        value: 18500.25,
        change: 125.50,
        changePercent: 0.68,
        timestamp: Date.now(),
        source: 'telegram_index_channel'
      },
      {
        index: 'SENSEX',
        value: 62500.75,
        change: 450.25,
        changePercent: 0.72,
        timestamp: Date.now(),
        source: 'telegram_index_channel'
      }
    ];
  } catch (error) {
    console.error('Error in getTelegramIndexData:', error);
    return [];
  }
}

// Helper function to format signal messages
function formatSignalMessage(symbol, action, price, message) {
  const actionEmoji = action === 'BUY' ? '🟢' : action === 'SELL' ? '🔴' : '🟡';
  const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  
  return `
${actionEmoji} <b>${action} SIGNAL</b>
📊 Symbol: <code>${symbol || 'N/A'}</code>
💰 Price: ₹${price || 'N/A'}
📝 Message: ${message}
🕐 Time: ${timestamp}

⚠️ <i>Not financial advice. Do your own research before trading.</i>
  `.trim();
}

// Simple workflow runner
function interpolate(template, context) {
  return template.replace(/\{\{\s*([^}]+)\s*\}\}/g, (_, expr) => {
    try {
      const fn = new Function('context', `with(context){ return ${expr} }`);
      const val = fn(context);
      return val == null ? '' : String(val);
    } catch {
      return '';
    }
  });
}

app.post('/api/workflows/:name/run', async (req, res) => {
  try {
    const wfPath = path.join(process.cwd(), 'src', 'workflows', `${req.params.name}.json`);
    const wf = JSON.parse(fs.readFileSync(wfPath, 'utf-8'));
    const context = { steps: {}, FINNHUB_API_KEY: FINNHUB_API_KEY?.trim() };
    for (const step of wf.steps) {
      if (step.type === 'http_request') {
        const url = interpolate(step.params.url, context);
        const method = (step.params.method || 'GET').toLowerCase();
        const resp = await axios({ method, url });
        context.steps[step.id] = { status: resp.status, body: resp.data };
      } else if (step.type === 'transform') {
        const inputExpr = step.params.input || '';
        const inputStr = interpolate(inputExpr, context);
        const input = typeof inputStr === 'string' ? JSON.parse(JSON.stringify(context.steps.fetch_stock?.body || {})) : inputStr;
        const mapping = {};
        for (const [k, v] of Object.entries(step.params.mapping || {})) {
          const result = interpolate(String(v), { ...context, input });
          mapping[k] = isNaN(Number(result)) ? result : Number(result);
        }
        context.steps[step.id] = mapping;
      } else if (step.type === 'webhook_response') {
        const body = JSON.parse(interpolate(JSON.stringify(step.params.body || {}), context));
        const status = step.params.status || 200;
        return res.status(status).json(body);
      }
    }
    res.json({ ok: true, steps: context.steps });
  } catch (e) {
    res.status(400).json({ error: 'Failed to run workflow' });
  }
});

const server = http.createServer(app);

// WebSocket streaming
const wss = new WebSocketServer({ server, path: '/ws/live' });

const subscribers = new Map(); // ws -> Set(symbol)

// Shared Finnhub socket (if API key available)
let finnhubSocket = null;
const symbolRefCount = new Map(); // symbol -> count

function ensureFinnhubSocket() {
  if (!FINNHUB_API_KEY) return; // demo mode
  if (finnhubSocket && finnhubSocket.readyState === WebSocket.OPEN) return;
  if (finnhubSocket && finnhubSocket.readyState === WebSocket.CONNECTING) return;
  const url = `wss://ws.finnhub.io?token=${FINNHUB_API_KEY}`;
  finnhubSocket = new WebSocket(url);
  finnhubSocket.onopen = () => {
    // re-subscribe all symbols
    for (const [symbol, count] of symbolRefCount.entries()) {
      if (count > 0) finnhubSocket.send(JSON.stringify({ type: 'subscribe', symbol }));
    }
  };
  finnhubSocket.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      if (data.type === 'trade' && Array.isArray(data.data)) {
        for (const t of data.data) {
          const msg = { type: 'tick', symbol: t.s, price: t.p, ts: t.t };
          // broadcast only to clients that subscribed for this symbol
          for (const [ws, set] of subscribers.entries()) {
            if (ws.readyState === WebSocket.OPEN && set.has(t.s)) {
              ws.send(JSON.stringify(msg));
            }
          }
        }
      }
    } catch {}
  };
  finnhubSocket.onclose = () => {
    // attempt reconnect after short delay
    setTimeout(() => ensureFinnhubSocket(), 1000);
  };
  finnhubSocket.onerror = () => {};
}

wss.on('connection', (ws) => {
  subscribers.set(ws, new Set());
  ws.on('message', async (msg) => {
    try {
      const { type, symbol } = JSON.parse(msg.toString());
      if (type === 'subscribe' && symbol) {
        subscribers.get(ws).add(symbol);
        if (FINNHUB_API_KEY) {
          ensureFinnhubSocket();
          const prev = symbolRefCount.get(symbol) || 0;
          symbolRefCount.set(symbol, prev + 1);
          if (finnhubSocket && finnhubSocket.readyState === WebSocket.OPEN && prev === 0) {
            finnhubSocket.send(JSON.stringify({ type: 'subscribe', symbol }));
          }
        }
      }
      if (type === 'unsubscribe' && symbol) {
        subscribers.get(ws).delete(symbol);
        if (FINNHUB_API_KEY) {
          const prev = symbolRefCount.get(symbol) || 0;
          const next = Math.max(0, prev - 1);
          symbolRefCount.set(symbol, next);
          if (finnhubSocket && finnhubSocket.readyState === WebSocket.OPEN && next === 0) {
            finnhubSocket.send(JSON.stringify({ type: 'unsubscribe', symbol }));
          }
        }
      }
    } catch {}
  });
  ws.on('close', () => subscribers.delete(ws));
});

// Demo tick generator (used only when no API key)
if (!FINNHUB_API_KEY) {
  setInterval(() => {
    for (const [ws, set] of subscribers.entries()) {
      if (ws.readyState !== WebSocket.OPEN) continue;
      for (const sym of set) {
        const price = 2400 + Math.random() * 200;
        ws.send(JSON.stringify({ type: 'tick', symbol: sym, price, ts: Date.now() }));
      }
    }
  }, 1000);
}

// Telegram Bot Message Handling
if (telegramBot) {
  telegramBot.on('message', (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text;
    
    // Handle different types of messages
    if (text === '/start') {
      telegramBot.sendMessage(chatId, 'Welcome to Stock Predict Bot! 🚀\n\nUse /signals to get latest trading signals\nUse /index to get market index data\nUse /help for more commands');
    } else if (text === '/signals') {
      getTelegramSignals().then(signals => {
        if (signals.length > 0) {
          const signalText = signals.map(signal => 
            `${signal.action === 'BUY' ? '🟢' : '🔴'} ${signal.symbol} - ₹${signal.price} (${signal.confidence}% confidence)`
          ).join('\n');
          telegramBot.sendMessage(chatId, `📊 Latest Signals:\n\n${signalText}`);
        } else {
          telegramBot.sendMessage(chatId, 'No signals available at the moment.');
        }
      });
    } else if (text === '/index') {
      getTelegramIndexData().then(indexData => {
        if (indexData.length > 0) {
          const indexText = indexData.map(index => 
            `📈 ${index.index}: ₹${index.value} (${index.changePercent > 0 ? '+' : ''}${index.changePercent}%)`
          ).join('\n');
          telegramBot.sendMessage(chatId, `📊 Market Indices:\n\n${indexText}`);
        } else {
          telegramBot.sendMessage(chatId, 'No index data available at the moment.');
        }
      });
    } else if (text === '/help') {
      telegramBot.sendMessage(chatId, 
        '🤖 Stock Predict Bot Commands:\n\n' +
        '/start - Welcome message\n' +
        '/signals - Get latest trading signals\n' +
        '/index - Get market index data\n' +
        '/help - Show this help message\n\n' +
        '⚠️ Not financial advice. Do your own research before trading.'
      );
    }
  });
  
  telegramBot.on('error', (error) => {
    console.error('Telegram Bot error:', error);
  });
  
  telegramBot.on('polling_error', (error) => {
    console.error('Telegram Bot polling error:', error);
  });
}

server.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
  if (telegramBot) {
    console.log('Telegram Bot is active and polling for messages');
  }
});


