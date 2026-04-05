const dotenv = require("dotenv");

dotenv.config();

const env = {
  port: Number(process.env.PORT || 4000),
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/finance_dashboard",
  jwtSecret: process.env.JWT_SECRET || "unsafe_dev_secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
};

module.exports = { env };
