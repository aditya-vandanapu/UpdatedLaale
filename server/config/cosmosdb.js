// config/cosmosdb.js
require('dotenv').config();

const cosmosConfig = {
  COSMOS_ENDPOINT: process.env.COSMOS_ENDPOINT,
  COSMOS_KEY: process.env.COSMOS_KEY,
  COSMOS_DATABASE: process.env.COSMOS_DATABASE,
  COSMOS_CONTAINER: process.env.COSMOS_CONTAINER
};

// Debugging - remove after verification
console.log('Cosmos Config:', {
  endpoint: cosmosConfig.COSMOS_ENDPOINT,
  key: cosmosConfig.COSMOS_KEY ? '***' : 'MISSING'
});

module.exports = cosmosConfig;