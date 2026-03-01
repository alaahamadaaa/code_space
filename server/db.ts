import mongoose from "mongoose";

export async function connectDB() {
  if (!process.env.MONGO_URI) {
    console.warn("⚠️ MONGO_URI is not set. Please add it to your Replit Secrets to connect to MongoDB.");
    // We do not throw error here to allow the server to start (for frontend to be accessible)
    // but the API calls requiring DB will fail gracefully.
    return;
  }
  
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected successfully via Mongoose");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
  }
}
