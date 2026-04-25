import { Request, Response, NextFunction } from "express";
import { findOrCreatePlayer, getRanking } from "../services/player.service";

export async function createOrFindPlayer(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { name } = req.body;

    if (!name || typeof name !== "string" || name.trim() === "") {
      res.status(400).json({ success: false, error: "Nome inválido." });
      return;
    }

    const player = await findOrCreatePlayer(name.trim());

    res.status(200).json({ success: true, data: player });
  } catch (err) {
    next(err);
  }
}

export async function ranking(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const players = await getRanking();
    res.status(200).json({ success: true, data: players });
  } catch (err) {
    next(err);
  }
}