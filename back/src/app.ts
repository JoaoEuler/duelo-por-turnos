import express from "express";
import cors from "cors";
import playerRoutes from "./routes/player.routes";
import battleRoutes from "./routes/battle.routes";
import adminRoutes from "./routes/admin.routes";
import { errorMiddleware } from "./middlewares/error.middleware";

const app = express();
const PORT = process.env.PORT || 3333;

// Middlewares globais
app.use(cors({
  origin: ["http://localhost:3000", "http://26.62.142.141:3000"],
}));
app.use(express.json());

// Rotas
app.use("/api/v1/players", playerRoutes);
app.use("/api/v1/battles", battleRoutes);
app.use("/api/v1/admin", adminRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Middleware de erros — deve ser o último
app.use(errorMiddleware);

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});

export default app;