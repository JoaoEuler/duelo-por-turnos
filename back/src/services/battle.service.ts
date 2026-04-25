import prisma from "../lib/prisma";
import { decideBotAction } from "./bot.service";
import {
  buildAttackResult,
  buildDefendResult,
  buildSpecialResult,
  hasMana,
  regenMana,
} from "../utils/combat";
import { CLASS_STATS } from "../utils/classes";
import {
  ActionType,
  BattleState,
  CharacterClass,
  CharacterStats,
  GameEvent,
  TurnResult,
} from "../types";

// Batalhas ativas em memória
const activeBattles = new Map<number, BattleState>();

// ─── Inicia uma nova batalha ─────────────────────────────────────────

export async function startBattle(
  playerId: number,
  playerClass: CharacterClass
): Promise<{
  battleId: number;
  playerStats: CharacterStats;
  botStats: CharacterStats;
  botClass: CharacterClass;
}> {
  const classes: CharacterClass[] = ["KNIGHT", "ARCHER", "SWORDSMAN"];
  const botClass = classes[Math.floor(Math.random() * classes.length)];

  const battle = await prisma.battle.create({
    data: { playerId, playerClass, botClass },
  });

  const playerStats = { ...CLASS_STATS[playerClass] };
  const botStats = { ...CLASS_STATS[botClass] };

  const state: BattleState = {
    battleId: battle.id,
    turn: 0,
    playerClass,
    botClass,
    playerStats,
    botStats,
    playerDefending: false,
    botDefending: false,
  };

  activeBattles.set(battle.id, state);

  return { battleId: battle.id, playerStats, botStats, botClass };
}

// ─── Processa um turno completo ──────────────────────────────────────

export async function processTurn(
  battleId: number,
  playerAction: ActionType
): Promise<TurnResult> {
  const state = activeBattles.get(battleId);
  if (!state) throw new Error("Batalha não encontrada ou já encerrada.");

  const battle = await prisma.battle.findUnique({ where: { id: battleId } });
  if (!battle || !battle.isActive) throw new Error("Batalha inativa.");

  if (!hasMana(state.playerStats, playerAction)) {
    throw new Error(`Mana insuficiente para a ação: ${playerAction}`);
  }

  state.turn += 1;
  state.playerDefending = false;
  state.botDefending = false;

  // ── Fase 1: Ação do player ───────────────────────────────────────

  let playerResult;

  if (playerAction === "attack") {
    playerResult = buildAttackResult(
      "player", state.playerClass,
      state.playerStats, state.botStats,
      state.botDefending
    );
    state.botStats.hp -= playerResult.damage;
  } else if (playerAction === "defend") {
    playerResult = buildDefendResult("player", state.playerClass);
    state.playerDefending = true;
  } else {
    playerResult = buildSpecialResult(
      "player", state.playerClass,
      state.playerStats, state.botStats,
      state.botDefending
    );
    if (state.playerClass === "KNIGHT") {
      state.playerDefending = true;
    } else {
      state.botStats.hp -= playerResult.damage;
    }
  }

  state.playerStats.mp -= playerResult.mpCost;

  // ── Verifica morte do bot ────────────────────────────────────────

  let battleOver = false;
  let winner: "player" | "bot" | undefined;

  if (state.botStats.hp <= 0) {
    state.botStats.hp = 0;
    battleOver = true;
    winner = "player";
  }

  // ── Fase 2: Ação do bot ──────────────────────────────────────────

  const botActionType = decideBotAction(
    state.botStats, state.botClass, state.playerStats
  );

  let botResult;

  if (!battleOver) {
    if (botActionType === "attack") {
      botResult = buildAttackResult(
        "bot", state.botClass,
        state.botStats, state.playerStats,
        state.playerDefending
      );
      state.playerStats.hp -= botResult.damage;
    } else if (botActionType === "defend") {
      botResult = buildDefendResult("bot", state.botClass);
      state.botDefending = true;
    } else {
      botResult = buildSpecialResult(
        "bot", state.botClass,
        state.botStats, state.playerStats,
        state.playerDefending
      );
      if (state.botClass === "KNIGHT") {
        state.botDefending = true;
      } else {
        state.playerStats.hp -= botResult.damage;
      }
    }

    if (hasMana(state.botStats, botActionType)) {
      state.botStats.mp -= botResult.mpCost;
    } else {
      botResult.mpCost = 0;
    }

    if (state.playerStats.hp <= 0) {
      state.playerStats.hp = 0;
      battleOver = true;
      winner = "bot";
    }
  } else {
    botResult = {
      actor: "bot" as const,
      action: "attack" as const,
      damage: 0,
      isCrit: false,
      mpCost: 0,
      isDefending: false,
      description: "",
    };
  }

  // ── Regeneração de mana ──────────────────────────────────────────

  state.playerStats = regenMana(state.playerStats, 10);
  state.botStats = regenMana(state.botStats, 10);

  // ── Eventos do turno ─────────────────────────────────────────────

  const events: GameEvent[] = [];
  if (playerResult.isCrit) events.push("PLAYER_CRITICAL");
  if (botResult.isCrit) events.push("BOT_CRITICAL");
  if (playerResult.isDefending) events.push("PLAYER_DEFENDED");
  if (botResult.isDefending) events.push("BOT_DEFENDED");
  if (playerResult.action === "special") events.push("PLAYER_USED_SPECIAL");
  if (botResult.action === "special") events.push("BOT_USED_SPECIAL");
  if (state.playerStats.hp / state.playerStats.maxHp < 0.3) events.push("PLAYER_LOW_HP");
  if (state.botStats.hp / state.botStats.maxHp < 0.3) events.push("BOT_LOW_HP");
  if (battleOver) events.push("BATTLE_OVER");

  // ── Persiste log ─────────────────────────────────────────────────

  await prisma.battleLog.create({
    data: {
      battleId,
      turn: state.turn,
      actor: "player",
      action: playerResult.action,
      damage: playerResult.damage,
      isCrit: playerResult.isCrit,
      playerHp: state.playerStats.hp,
      botHp: state.botStats.hp,
      playerMp: state.playerStats.mp,
      botMp: state.botStats.mp,
    },
  });

  // ── Finaliza batalha ─────────────────────────────────────────────

  if (battleOver) {
    await prisma.battle.update({
      where: { id: battleId },
      data: {
        isActive: false,
        result: winner === "player" ? "VICTORY" : "DEFEAT",
        turns: state.turn,
      },
    });

    await prisma.player.update({
      where: { id: battle.playerId },
      data: winner === "player"
        ? { wins: { increment: 1 } }
        : { losses: { increment: 1 } },
    });

    activeBattles.delete(battleId);
  }

  return {
    turn: state.turn,
    playerAction: playerResult,
    botAction: botResult,
    playerStats: { ...state.playerStats },
    botStats: { ...state.botStats },
    battleOver,
    winner,
    events,
  };
}