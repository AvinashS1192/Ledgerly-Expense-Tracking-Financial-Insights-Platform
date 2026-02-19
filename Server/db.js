const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

async function DBConnection() {
  try {
    await mongoose
      .connect(process.env.MONGOOSE_URI)
      .then(console.log("DB Connected"));
  } catch (error) {
    console.log("DB Connection Error:", error);
    process.exit(1);
  }
}
module.exports = { DBConnection };
