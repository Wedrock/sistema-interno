import express, { ErrorRequestHandler } from "express";
import cors from "cors";

import { routes } from "./routes";

const app = express();

app.use(cors());
app.use(express.json());
app.use(routes);

// Erros não tratados (ex.: JSON mal formatado no corpo) sempre respondem em JSON
const tratarErros: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error?.type === "entity.parse.failed") {
    response.status(400).json({ mensagem: "JSON inválido no corpo da requisição" });
    return;
  }

  console.error(error);
  response.status(error?.status ?? 500).json({ mensagem: "Erro interno do servidor" });
};

app.use(tratarErros);

export { app };
export default app;
