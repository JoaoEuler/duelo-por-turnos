import { CharacterStats, ActionType, ActionResult, Actor, CharacterClass } from "../types";
import { CLASS_NAMES, MANA_COST } from "./classes";

function rollCrit(critChance: number): boolean {
  return Math.random() < critChance;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function calcDamage(
  attacker: CharacterStats,
  defender: CharacterStats,
  isDefending: boolean
): { damage: number; isCrit: boolean } {
  const isCrit = rollCrit(attacker.critChance);
  const defenseReduction = isDefending
    ? defender.defense * 0.8
    : defender.defense * 0.4;

  let damage = attacker.attack - defenseReduction;
  damage = Math.max(1, damage);
  if (isCrit) damage = Math.floor(damage * 1.8);

  return { damage: Math.floor(damage), isCrit };
}

export function calcSpecialDamage(
  attackerClass: CharacterClass,
  attacker: CharacterStats,
  defender: CharacterStats,
  isDefending: boolean
): { damage: number; isCrit: boolean } {
  const isCrit = rollCrit(attacker.critChance);
  const defenseReduction = isDefending
    ? defender.defense * 0.8
    : defender.defense * 0.4;

  let damage = 0;

  switch (attackerClass) {
    case "ARCHER":
      damage = (attacker.attack * 2.5) - defenseReduction;
      break;
    case "SWORDSMAN":
      const hit1 = Math.max(1, attacker.attack - defenseReduction);
      const hit2 = Math.max(1, attacker.attack - defenseReduction * 0.5);
      damage = hit1 + hit2;
      break;
    case "KNIGHT":
      damage = Math.max(1, attacker.attack - defenseReduction);
      break;
  }

  if (isCrit) damage = Math.floor(damage * 1.8);
  return { damage: Math.max(1, Math.floor(damage)), isCrit };
}

export function buildAttackResult(
  actor: Actor,
  actorClass: CharacterClass,
  attacker: CharacterStats,
  defender: CharacterStats,
  defenderIsDefending: boolean
): ActionResult {
  const { damage, isCrit } = calcDamage(attacker, defender, defenderIsDefending);
  const actorName = CLASS_NAMES[actorClass];

  return {
    actor,
    action: "attack",
    damage,
    isCrit,
    mpCost: MANA_COST.attack,
    isDefending: false,
    description: isCrit
      ? `${actorName} acertou um golpe CRÍTICO causando ${damage} de dano!`
      : `${actorName} atacou causando ${damage} de dano.`,
  };
}

export function buildDefendResult(
  actor: Actor,
  actorClass: CharacterClass
): ActionResult {
  const actorName = CLASS_NAMES[actorClass];

  return {
    actor,
    action: "defend",
    damage: 0,
    isCrit: false,
    mpCost: MANA_COST.defend,
    isDefending: true,
    description: `${actorName} assumiu postura defensiva.`,
  };
}

export function buildSpecialResult(
  actor: Actor,
  actorClass: CharacterClass,
  attacker: CharacterStats,
  defender: CharacterStats,
  defenderIsDefending: boolean
): ActionResult {
  const { damage, isCrit } = calcSpecialDamage(
    actorClass, attacker, defender, defenderIsDefending
  );
  const actorName = CLASS_NAMES[actorClass];

  const descriptions: Record<CharacterClass, string> = {
    KNIGHT: `${actorName} ativou Escudo Sagrado! Defesa reforçada por 1 turno.`,
    ARCHER: `${actorName} disparou Chuva de Flechas causando ${damage} de dano!`,
    SWORDSMAN: `${actorName} desencadeou Fúria Dupla causando ${damage} de dano total!`,
  };

  return {
    actor,
    action: "special",
    damage: actorClass === "KNIGHT" ? 0 : damage,
    isCrit,
    mpCost: MANA_COST.special,
    isDefending: actorClass === "KNIGHT",
    description: descriptions[actorClass],
  };
}

export function hasMana(stats: CharacterStats, action: ActionType): boolean {
  return stats.mp >= MANA_COST[action];
}

export function regenMana(stats: CharacterStats, amount: number = 10): CharacterStats {
  return {
    ...stats,
    mp: clamp(stats.mp + amount, 0, stats.maxMp),
  };
}