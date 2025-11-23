const { SmartAPI } = require('smartapi-javascript');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const totp = require('totp-generator');

// Configuration
const API_KEY = process.env.ANGEL_API_KEY;
const CLIENT_CODE = process.env.ANGEL_CLIENT_CODE;
const PASSWORD = process.env.ANGEL_PASSWORD;
const TOTP_KEY = process.env.ANGEL_TOTP_KEY;

let smartApi = null;
let jwtToken = null;

// Symbol Mapping Cache
let symbolMap = new Map(); // Symbol -> Token
let tokenMap = new Map();  // Token -> Symbol Details
const SCRIP_MASTER_URL = 'https://margincalculator.angelbroking.com/OpenAPI_File/files/OpenAPIScripMaster.json';
const SCRIP_FILE_PATH = path.join(__dirname, '../../scrip_master.json');

// Initialize Angel One
async function initAngelOne() {
    if (!API_KEY) {
        console.warn('ANGEL_API_KEY not set. Angel One integration disabled.');
        return false;
    }

    smartApi = new SmartAPI({
        api_key: API_KEY,
    });

    // Load Scrip Master
    await loadScripMaster();

    // Login if credentials exist
    if (CLIENT_CODE && PASSWORD && TOTP_KEY) {
        await login();
    } else {
        console.warn('Angel One Credentials (CLIENT_CODE, PASSWORD, TOTP_KEY) missing. Real-time data will be limited.');
    }

    return true;
}

// Login Logic
async function login() {
    try {
        const totpToken = totp(TOTP_KEY);
        const data = await smartApi.generateSession(CLIENT_CODE, PASSWORD, totpToken);

        if (data.status) {
            jwtToken = data.data.jwtToken;
            console.log('Angel One Login Successful');
            return true;
        } else {
            console.error('Angel One Login Failed:', data.message);
            return false;
        }
    } catch (error) {
        console.error('Angel One Login Error:', error.message);
        return false;
    }
}

// Load Scrip Master (Download if not exists or old)
async function loadScripMaster() {
    try {
        let data = null;

        // Check if file exists and is recent (less than 24 hours)
        if (fs.existsSync(SCRIP_FILE_PATH)) {
            const stats = fs.statSync(SCRIP_FILE_PATH);
            const now = new Date().getTime();
            if (now - stats.mtimeMs < 24 * 60 * 60 * 1000) {
                console.log('Loading Scrip Master from cache...');
                const raw = fs.readFileSync(SCRIP_FILE_PATH);
                data = JSON.parse(raw);
            }
        }

        if (!data) {
            console.log('Downloading Scrip Master from Angel One...');
            const response = await axios.get(SCRIP_MASTER_URL);
            data = response.data;
            fs.writeFileSync(SCRIP_FILE_PATH, JSON.stringify(data));
        }

        // Build Maps (Focus on NSE/BSE Equity)
        console.log('Building Symbol Maps...');
        data.forEach(scrip => {
            if (scrip.exch_seg === 'NSE' && scrip.symbol.endsWith('-EQ')) {
                const cleanSymbol = scrip.symbol.replace('-EQ', '');
                symbolMap.set(cleanSymbol, scrip);
                tokenMap.set(scrip.token, scrip);
            }
        });
        console.log(`Loaded ${symbolMap.size} NSE Equity symbols.`);

        if (symbolMap.size === 0) {
            console.warn('Warning: Symbol map is empty! Check filtering logic.');
            // Log a few raw items to see why they failed
            const nseRaw = data.filter(s => s.exch_seg === 'NSE').slice(0, 3);
            console.log('Sample NSE Raw Items:', JSON.stringify(nseRaw, null, 2));
        }

    } catch (error) {
        console.error('Error loading Scrip Master:', error.message);
    }
}

// Search Stocks
async function searchStocks(query) {
    console.log(`Searching for: ${query} in ${symbolMap.size} symbols`);
    if (!query) return [];
    const q = query.toUpperCase();
    const results = [];
    let count = 0;

    for (const [symbol, details] of symbolMap.entries()) {
        if (symbol.includes(q) || details.name.includes(q)) {
            results.push({
                symbol: symbol,
                name: details.name,
                exchange: details.exch_seg,
                token: details.token
            });
            count++;
            if (count >= 20) break;
        }
    }
    return results;
}

// Get Quote (Mock if no login, Real if login)
async function getQuote(symbol) {
    const scrip = symbolMap.get(symbol);
    if (!scrip) throw new Error('Symbol not found');

    if (jwtToken) {
        try {
            // Use SmartAPI getLTP or Quote
            const response = await smartApi.getLTP({
                exchange: scrip.exch_seg,
                tradingsymbol: scrip.symbol,
                symboltoken: scrip.token
            });
            if (response.status) {
                return {
                    c: response.data.ltp,
                    d: 0, // Delta not always available in simple LTP
                    dp: 0,
                    h: response.data.high,
                    l: response.data.low,
                    o: response.data.open,
                    pc: response.data.close
                };
            }
        } catch (e) {
            console.error('Angel Quote Error:', e.message);
        }
    }

    // Fallback / Mock
    return {
        c: 2500 + Math.random() * 10,
        d: 5,
        dp: 0.2,
        h: 2510,
        l: 2490,
        o: 2495,
        pc: 2495
    };
}

module.exports = {
    initAngelOne,
    searchStocks,
    getQuote,
    symbolMap
};
