import { Router } from "express";
import prisma from "../lib/prisma";

const router = Router();

router.delete("/reset", async (req, res, next) => {
  try {
    await prisma.battleLog.deleteMany();
    await prisma.battle.deleteMany();
    await prisma.player.deleteMany();

    res.json({ success: true, message: "Banco de dados resetado com sucesso." });
  } catch (err) {
    next(err);
  }
});

export default router;