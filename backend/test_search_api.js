const axios = require('axios');

async function testSearch(query) {
    try {
        console.log(`Searching for: "${query}"...`);
        const res = await axios.get(`http://localhost:5002/api/stocks?q=${query}`);
        console.log(`Status: ${res.status}`);
        console.log(`Results found: ${res.data.data.length}`);
        if (res.data.data.length > 0) {
            console.log('Top 3 results:', res.data.data.slice(0, 3));
        } else {
            console.log('No results found.');
        }
    } catch (err) {
        console.error('Search failed:', err.message);
        if (err.response) {
            console.error('Response data:', err.response.data);
        }
    }
    console.log('---');
}

async function run() {
    await testSearch('REL');
    await testSearch('TCS');
    await testSearch('HDFC');
    await testSearch('INFY');
    await testSearch('MRF'); // High value stock
    await testSearch('ZOMATO'); // New age
}

run();
