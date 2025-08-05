const { CosmosClient } = require('@azure/cosmos');
const config = require('../config/cosmosdb');
// Initialize Cosmos DB client
const client = new CosmosClient({
  endpoint: config.COSMOS_ENDPOINT,
  key: config.COSMOS_KEY
});

const databaseId = config.COSMOS_DATABASE;
const containerId = config.COSMOS_CONTAINER;

class CosmosService {
  constructor() {
    this.database = null;
    this.container = null;
    this.initialized = false;
    this.initializePromise = this.initialize();
  }
  async ensureInitialized() {
    if (!this.initialized) {
      await this.initializePromise;
    }
  }

  async initialize() {
  try {
    // 1. Create database if not exists
    const { database } = await client.databases.createIfNotExists({ 
      id: config.COSMOS_DATABASE // Make sure this is defined in your .env
    });
    this.database = database;
    
    // 2. Create container if not exists
    const { container } = await this.database.containers.createIfNotExists({
      id: config.COSMOS_CONTAINER, // Make sure this is defined in your .env
      partitionKey: {
        paths: ["/email"],  // Partition by email
        version: 2          // Use partition key v2
      }
    });
    this.container = container;
    
    console.log('✅ Cosmos DB initialized successfully');
  } catch (err) {
    console.error('❌ Cosmos DB initialization error:', err);
    throw err;
  }
}
  // User operations
  async createUser(userData) {
    await this.ensureInitialized();
    try {
      const { resource: createdUser } = await this.container.items.create(userData);
      return createdUser;
    } catch (err) {
      console.error('Error creating user:', err);
      throw err;
    }
  }

  async getUserByEmail(email) {
    await this.ensureInitialized();
    try {
      const querySpec = {
        query: "SELECT * FROM c WHERE c.email = @email",
        parameters: [{ name: "@email", value: email }]
      };

      const { resources: users } = await this.container.items.query(querySpec).fetchAll();
      return users[0] || null;
    } catch (err) {
      console.error('Error getting user by email:', err);
      throw err;
    }
  }

  async getUserByUsername(username) {
    await this.ensureInitialized();
    try {
      const querySpec = {
        query: "SELECT * FROM c WHERE c.username = @username",
        parameters: [{ name: "@username", value: username }]
      };

      const { resources: users } = await this.container.items.query(querySpec).fetchAll();
      return users[0] || null;
    } catch (err) {
      console.error('Error getting user by username:', err);
      throw err;
    }
  }

  async checkUserExists(email, username) {
    await this.ensureInitialized();
    try {
      const querySpec = {
        query: "SELECT * FROM c WHERE c.email = @email OR c.username = @username",
        parameters: [
          { name: "@email", value: email },
          { name: "@username", value: username }
        ]
      };

      const { resources: users } = await this.container.items.query(querySpec).fetchAll();
      return {
        emailExists: users.some(u => u.email === email),
        usernameExists: users.some(u => u.username === username)
      };
    } catch (err) {
      console.error('Error checking user existence:', err);
      throw err;
    }
  }
}

// Create singleton instance
const cosmosService = new CosmosService();

module.exports = cosmosService;