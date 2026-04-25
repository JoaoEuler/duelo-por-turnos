import { Router } from "express";
import { createBattle, executeTurn } from "../controllers/battle.controller";

const router = Router();

router.post("/", createBattle);
router.post("/:id/turn", executeTurn);

export default router;