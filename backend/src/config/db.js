import mongoose from 'mongoose';

const sanitizeMessage = (message = '') =>
  message.replace(/mongodb(\+srv)?:\/\/[^\s'"]+/gi, 'mongodb$1://[REDACTED]');

let listenersRegistered = false;

const registerConnectionListeners = () => {
  if (listenersRegistered) {
    return;
  }

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected.');
  });

  mongoose.connection.on('error', (error) => {
    console.error(`MongoDB runtime error: ${sanitizeMessage(error.message)}`);
  });

  listenersRegistered = true;
};

const connectDB = async () => {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    throw new Error('MONGODB_URI is not defined in backend/.env.');
  }

  if (/<username>|<password>|<cluster>/i.test(uri)) {
    throw new Error(
      'MONGODB_URI in backend/.env still contains placeholder values. Replace them with your MongoDB Atlas connection string.'
    );
  }

  registerConnectionListeners();

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(
      `MongoDB connected: ${conn.connection.host} (database: ${conn.connection.name})`
    );
    return conn;
  } catch (error) {
    const safeError = new Error(
      `MongoDB connection error: ${sanitizeMessage(error.message)}`
    );
    console.error(safeError.message);
    throw safeError;
  }
};

export default connectDB;
