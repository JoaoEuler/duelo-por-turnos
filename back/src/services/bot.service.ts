import { ActionType, CharacterStats, CharacterClass } from "../types";
import { hasMana } from "../utils/combat";

export function decideBotAction(
  botStats: CharacterStats,
  botClass: CharacterClass,
  playerStats: CharacterStats
): ActionType {
  const hpPercent = botStats.hp / botStats.maxHp;
  const roll = Math.random();

  // HP crítico: prioriza defesa
  if (hpPercent < 0.3) {
    if (hasMana(botStats, "defend") && roll < 0.55) return "defend";
  }

  // Tem mana para especial e decide usá-la
  if (hasMana(botStats, "special") && roll < 0.35) return "special";

  // Tem mana para defender e decide se defender
  if (hasMana(botStats, "defend") && roll < 0.2) return "defend";

  // Tem mana para atacar
  if (hasMana(botStats, "attack")) return "attack";

  // Sem mana nenhuma: defende sem custo (ação de emergência)
  return "defend";
}