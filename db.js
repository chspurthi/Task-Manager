const mongoose = require('mongoose');

// Holds a reference to the in-memory server instance so it can be
// shut down cleanly if the app process exits.
let memoryServer = null;

const connectDB = async () => {
  try {
    let uri = process.env.MONGO_URI;

    // .trim().toLowerCase() guards against invisible issues like Windows
    // CRLF line endings (which can turn "true" into "true\r") or accidental
    // spaces/casing differences in the .env file.
    const useMemoryDB = (process.env.USE_MEMORY_DB || '').trim().toLowerCase() === 'true';

    if (useMemoryDB) {
      // Lazily require this so the package is only needed when actually used
      // (it's a devDependency, not something a production server needs).
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      uri = memoryServer.getUri();
      console.log('Using in-memory MongoDB instance for local development');
      console.log('NOTE: all data will be lost when the server stops');
    }

    if (!uri) {
      throw new Error(
        'No MONGO_URI set and USE_MEMORY_DB is not "true". Set one of these in backend/.env'
      );
    }

    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message}`);
    process.exit(1);
  }
};

// Ensure the in-memory server shuts down cleanly on exit
const closeDB = async () => {
  await mongoose.connection.close();
  if (memoryServer) {
    await memoryServer.stop();
  }
};

module.exports = connectDB;
module.exports.closeDB = closeDB;
