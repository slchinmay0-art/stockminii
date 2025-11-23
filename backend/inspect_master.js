const fs = require('fs');
const path = require('path');

const SCRIP_FILE_PATH = path.join(__dirname, 'scrip_master.json');

try {
    const raw = fs.readFileSync(SCRIP_FILE_PATH);
    const data = JSON.parse(raw);
    console.log('Total items:', data.length);

    // Check for NSE items
    const nseItems = data.filter(s => s.exch_seg === 'NSE');
    console.log('NSE items count:', nseItems.length);

    if (nseItems.length > 0) {
        console.log('First 5 NSE items symbols:', nseItems.slice(0, 5).map(s => s.symbol));
        console.log('First NSE item full:', JSON.stringify(nseItems[0], null, 2));
    } else {
        console.log('No NSE items found.');
    }

} catch (err) {
    console.error('Error:', err.message);
}
