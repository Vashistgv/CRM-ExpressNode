import express from "express";
import cors from "cors";
import morgan from "morgan";
import router from "./routes/index.routes.js";
import { ErrorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use(router);
app.use(ErrorHandler);

export default app;
