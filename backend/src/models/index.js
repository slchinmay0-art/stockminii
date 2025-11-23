const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Stock = sequelize.define('Stock', {
    symbol: {
        type: DataTypes.STRING,
        primaryKey: true,
        allowNull: false
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    exchange: {
        type: DataTypes.STRING,
        defaultValue: 'NSE'
    },
    token: {
        type: DataTypes.STRING,
        allowNull: false
    }
});

const StockDetail = sequelize.define('StockDetail', {
    symbol: {
        type: DataTypes.STRING,
        primaryKey: true,
        references: {
            model: Stock,
            key: 'symbol'
        }
    },
    ltp: DataTypes.FLOAT,
    change: DataTypes.FLOAT,
    pChange: DataTypes.FLOAT,
    open: DataTypes.FLOAT,
    high: DataTypes.FLOAT,
    low: DataTypes.FLOAT,
    close: DataTypes.FLOAT,
    volume: DataTypes.BIGINT,
    marketCap: DataTypes.BIGINT,
    updatedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
});

const HistoricalPrice = sequelize.define('HistoricalPrice', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    symbol: {
        type: DataTypes.STRING,
        allowNull: false,
        references: {
            model: Stock,
            key: 'symbol'
        }
    },
    date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    open: DataTypes.FLOAT,
    high: DataTypes.FLOAT,
    low: DataTypes.FLOAT,
    close: DataTypes.FLOAT,
    volume: DataTypes.BIGINT
});

// Relationships
Stock.hasOne(StockDetail, { foreignKey: 'symbol' });
StockDetail.belongsTo(Stock, { foreignKey: 'symbol' });

Stock.hasMany(HistoricalPrice, { foreignKey: 'symbol' });
HistoricalPrice.belongsTo(Stock, { foreignKey: 'symbol' });

module.exports = { Stock, StockDetail, HistoricalPrice };
