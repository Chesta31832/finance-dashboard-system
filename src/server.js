const { env } = require("./config/env");
const { connectDatabase } = require("./config/db");
const { app } = require("./app");

async function startServer() {
  try {
    await connectDatabase();
    app.listen(env.port, () => {
      // Keep startup logging explicit so local debugging is simple.
      console.log(`Finance backend running on port ${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
}

startServer();
