const mongoose = require("mongoose");

async function connectWithDB() {
  try {
    const connection = await mongoose.connect("mongodb://localhost:27017/Module-5");

    console.log(`DB CONNECTED: ${connection.connection.host}`);
  } catch (error) {
    console.error("DB CONNECTION FAILED:", error.message);
    process.exit(1);
  }
}
// connectWithDB();
module.exports = connectWithDB;
