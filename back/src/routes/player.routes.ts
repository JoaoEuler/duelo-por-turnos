import { Router } from "express";
import { createOrFindPlayer, ranking } from "../controllers/player.controller";

const router = Router();

router.post("/", createOrFindPlayer);
router.get("/ranking", ranking);

export default router;