import "dotenv/config";
import morgan from "morgan";
import express from "express";
import cors from "cors";
import path from "path";
import http from "http";
import errorMiddleware from "./middlewares/error.middleware.js";
import routes from "./routes.js";
import BaseError from "./common/base_classes/base-error.js";
import logger from "./utils/logger.util.js";
import setupSwagger from "./common/docs/swagger.js";
import { initScheduledTasks } from "./crons/delete-anak.cron.js";

class ExpressApplication {
  constructor(port) {
    this.port = port;
    this.app = express();
    this.setupMiddleware();
    this.setupRoutes(routes);
    this.setupErrorHandler();
    initScheduledTasks();
  }

  setupMiddleware() {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: false }));
    this.app.use(morgan("tiny"));
  }

  setupRoutes(routes) {
    // Serve static public images
    this.app.use(
      "/images",
      express.static(path.join(process.cwd(), "public", "images")),
    );

    const router = express.Router();

    routes.forEach((route) => {
      router.use(`/api${route.path}`, route.route);
    });

    this.app.use(router);

    // Setup Swagger UI documentation
    setupSwagger(this.app);

    // 404 Catch-all handler
    this.app.use("*splat", (req, res, next) => {
      logger.error(`Route not found: ${req.originalUrl}`);
      next(BaseError.notFound("Route not found"));
    });
  }

  setupErrorHandler() {
    this.app.use(errorMiddleware.errorHandler);
  }

  start() {
    const server = http.createServer(this.app);
    server.listen(this.port, () => {
      logger.info(`Server is running on port ${this.port}`);
    });
    return server;
  }
}

export default ExpressApplication;
