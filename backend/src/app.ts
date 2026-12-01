import express from "express";
import cors from "cors";

import { router } from "./routes";

const app = express();

app.use(cors());
app.use(express.json());
app.use(router);

export { app };

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

export default app;