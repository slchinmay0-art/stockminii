const axios = require('axios');
const fs = require('fs');
const path = require('path');

const SCRIP_MASTER_URL = 'https://margincalculator.angelbroking.com/OpenAPI_File/files/OpenAPIScripMaster.json';
const TARGET_PATH = path.join(__dirname, 'scrip_master.json');

async function download() {
    console.log('Attempting to download from:', SCRIP_MASTER_URL);
    try {
        const response = await axios.get(SCRIP_MASTER_URL);
        console.log('Download status:', response.status);
        console.log('Data type:', typeof response.data);
        if (Array.isArray(response.data)) {
            console.log('Data is an array. Length:', response.data.length);
            fs.writeFileSync(TARGET_PATH, JSON.stringify(response.data));
            console.log('Saved to:', TARGET_PATH);
        } else {
            console.log('Data is NOT an array. Preview:', JSON.stringify(response.data).slice(0, 100));
        }
    } catch (error) {
        console.error('Download failed:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
        }
    }
}

download();
