import { Request, Response, NextFunction } from "express";
import { startBattle, processTurn } from "../services/battle.service";
import { CharacterClass, ActionType } from "../types";

const VALID_CLASSES: CharacterClass[] = ["KNIGHT", "ARCHER", "SWORDSMAN"];
const VALID_ACTIONS: ActionType[] = ["attack", "defend", "special"];

export async function createBattle(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { playerId, playerClass } = req.body;

    if (!playerId || typeof playerId !== "number") {
      res.status(400).json({ success: false, error: "playerId inválido." });
      return;
    }

    if (!VALID_CLASSES.includes(playerClass)) {
      res.status(400).json({ success: false, error: "Classe inválida." });
      return;
    }

    const result = await startBattle(playerId, playerClass);

    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function executeTurn(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const battleId = parseInt(req.params.id as string);
    const { action } = req.body;

    if (isNaN(battleId)) {
      res.status(400).json({ success: false, error: "battleId inválido." });
      return;
    }

    if (!VALID_ACTIONS.includes(action)) {
      res.status(400).json({ success: false, error: "Ação inválida." });
      return;
    }

    const result = await processTurn(battleId, action);

    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}