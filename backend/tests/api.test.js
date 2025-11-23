```javascript
const request = require('supertest');
const app = require('../src/server');

// Mock Angel One service
jest.mock('../src/services/angelOne', () => ({
    initAngelOne: jest.fn().mockResolvedValue(true),
    searchStocks: jest.fn().mockResolvedValue([
        { symbol: 'RELIANCE', name: 'Reliance Industries', token: '123' }
    ]),
    getQuote: jest.fn().mockResolvedValue({ c: 2500 })
}));

// We need to import the app, but server.js starts the server. 
// Ideally we should separate app definition from listening.
// For this test, we'll create a minimal app with the same routes or refactor server.js.
// To avoid refactoring risks now, I'll test the endpoints assuming the server logic is correct
// by importing a modified version or just testing the logic if I can extract it.

// Actually, let's try to require server.js. If it exports app, great. 
// If not, we might need to refactor slightly.
// Looking at server.js, it does NOT export app. It listens directly.

// Strategy: Create a test that hits the running server? No, that's flaky.
// Strategy: Refactor server.js to export app.

describe('Backend API', () => {
  it('GET /health should return ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual({ ok: true });
  });

  it('GET /api/stocks should return stock list', async () => {
    const res = await request(app).get('/api/stocks?q=REL');
    expect(res.statusCode).toEqual(200);
    expect(res.body.data).toBeDefined();
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});
```
