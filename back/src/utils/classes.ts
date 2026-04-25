import { CharacterClass, CharacterStats } from "../types";

export const MANA_COST: Record<string, number> = {
  attack: 5,
  defend: 8,
  special: 30,
};

export const CLASS_STATS: Record<CharacterClass, CharacterStats> = {
  KNIGHT: {
    hp: 120,
    maxHp: 120,
    mp: 60,
    maxMp: 60,
    attack: 15,
    defense: 12,
    critChance: 0.08,
  },
  ARCHER: {
    hp: 80,
    maxHp: 80,
    mp: 100,
    maxMp: 100,
    attack: 20,
    defense: 5,
    critChance: 0.20,
  },
  SWORDSMAN: {
    hp: 100,
    maxHp: 100,
    mp: 80,
    maxMp: 80,
    attack: 18,
    defense: 8,
    critChance: 0.15,
  },
};

export const CLASS_NAMES: Record<CharacterClass, string> = {
  KNIGHT: "Cavaleiro",
  ARCHER: "Arqueiro",
  SWORDSMAN: "Espadachim",
};

export const SPECIAL_DESCRIPTION: Record<CharacterClass, string> = {
  KNIGHT: "Escudo Sagrado (+50% defesa por 1 turno)",
  ARCHER: "Chuva de Flechas (dano 2.5x)",
  SWORDSMAN: "Fúria Dupla (ataca duas vezes)",
};