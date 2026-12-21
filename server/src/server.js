
import { mkdirSync } from "node:fs";
import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { UPLOADS_DIR } from "./constants/index.js";
import { app } from "./app.js";

const startServer = async () => {
  try {
    // Ensure upload directories exist
    mkdirSync(`${UPLOADS_DIR}products`, { recursive: true });

    // Connect to MongoDB
    await connectDB();

    // Start Express server
    const server = app.listen(env.PORT, () => {
      console.log(`API running on port ${env.PORT}`);
    });

    server.on("error", (error) => {
      console.error(
        error.code === "EADDRINUSE"
          ? `Port ${env.PORT} is already in use`
          : `Server error: ${error.message}`
      );

      process.exit(1);
    });

  } catch (error) {
    console.error(`Server startup failed: ${error.message}`);
    process.exit(1);
  }
};

startServer();
