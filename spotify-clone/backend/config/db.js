/**
 * Database Configuration for MongoDB Atlas
 * This file handles the connection to MongoDB Atlas database
 */

const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas database
 * Uses the connection string from environment variables
 */
const connectDB = async () => {
  try {
    // Connect to MongoDB Atlas with mongoose
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    
    // Log database name for confirmation
    console.log(`📂 Database: ${conn.connection.name}`);
    
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    
    // Exit the application if database connection fails
    process.exit(1);
  }
};

/**
 * Handle database connection events
 */
mongoose.connection.on('connected', () => {
  console.log('🔗 Mongoose connected to MongoDB Atlas');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('📡 Mongoose disconnected from MongoDB Atlas');
});

/**
 * Graceful shutdown handling
 * Closes database connection when application terminates
 */
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('🔒 Database connection closed due to app termination');
  process.exit(0);
});

module.exports = connectDB;