import mongoose from "mongoose";

let connectionPromise = null;

const connectDB = async () => {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/dragui";

  if (mongoose.connection.readyState === 1) return true;
  if (connectionPromise) return connectionPromise;

  connectionPromise = mongoose
    .connect(uri, { autoIndex: true, serverSelectionTimeoutMS: 5000 })
    .then((conn) => {
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      return true;
    })
    .catch((error) => {
      console.error("MongoDB Connection Error:", error.message);
      connectionPromise = null;
      return false;
    });

  return connectionPromise;
};

export const isDbConnected = () => mongoose.connection.readyState === 1;

export default connectDB;
