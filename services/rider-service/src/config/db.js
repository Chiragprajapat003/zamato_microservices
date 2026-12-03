const mongoose = require("mongoose");

async function connectDB() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Rider Service connected to MongoDB");
}

module.exports = connectDB;