import express, { ErrorRequestHandler } from "express";
import cors from "cors";

import { routes } from "./routes";

const app = express();

app.use(cors());
app.use(express.json());
app.use(routes);

const tratarErros: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error?.type === "entity.parse.failed") {
    response.status(400).json({ mensagem: "JSON inválido no corpo da requisição" });
    return;
  }

  if (error?.type === "entity.too.large") {
    response.status(413).json({ mensagem: "Arquivo grande demais (máximo 10 MB)" });
    return;
  }

  console.error(error);
  response.status(error?.status ?? 500).json({ mensagem: "Erro interno do servidor" });
};

app.use(tratarErros);

export { app };
export default app;
