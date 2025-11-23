const sequelize = require('./database');
const { Stock, StockDetail, HistoricalPrice } = require('./models');

async function sync() {
    try {
        await sequelize.authenticate();
        console.log('Database connection established.');

        // Sync all models
        await sequelize.sync({ force: false }); // Use force: true to drop tables
        console.log('Database synchronized.');

    } catch (error) {
        console.error('Unable to connect to the database:', error);
    } finally {
        await sequelize.close();
    }
}

sync();
