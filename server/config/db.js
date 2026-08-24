const mongoose = require('mongoose');

let mongoServer = null;

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;

    if (mongoUri) {
      console.log('Connecting to provided MongoDB URI...');
      await mongoose.connect(mongoUri);
      console.log(`MongoDB Connected successfully to ${mongoose.connection.host}`);
      return;
    }

    console.log('No MONGO_URI provided in environment. Initializing MongoMemoryServer for instant local database...');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
    console.log(`Connected to Embedded InMemory MongoDB at: ${uri}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    // If external mongo failed, try memory server fallback
    try {
      console.log('Attempting fallback to MongoMemoryServer...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      const uri = mongoServer.getUri();
      await mongoose.connect(uri);
      console.log(`Fallback connected to InMemory MongoDB at: ${uri}`);
    } catch (fallbackError) {
      console.error(`Fatal DB connection failure: ${fallbackError.message}`);
      process.exit(1);
    }
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
};

module.exports = { connectDB, disconnectDB };
