import mongoose from 'mongoose';
import env from './env.js';

// Kết nối MongoDB bằng Mongoose
export async function connectDB(uri = env.MONGO_URI) {
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  if (env.NODE_ENV !== 'test') console.log(`MongoDB đã kết nối: ${conn.connection.host}:${conn.connection.port}/${conn.connection.name}`);
  return conn;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
