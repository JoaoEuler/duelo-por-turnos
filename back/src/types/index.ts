export type CharacterClass = "KNIGHT" | "ARCHER" | "SWORDSMAN";
export type BattleResult = "VICTORY" | "DEFEAT";
export type ActionType = "attack" | "defend" | "special";
export type Actor = "player" | "bot";

export interface CharacterStats {
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  attack: number;
  defense: number;
  critChance: number;
}

export interface ActionResult {
  actor: Actor;
  action: ActionType;
  damage: number;
  isCrit: boolean;
  mpCost: number;
  isDefending: boolean;
  description: string;
}

export interface TurnResult {
  turn: number;
  playerAction: ActionResult;
  botAction: ActionResult;
  playerStats: CharacterStats;
  botStats: CharacterStats;
  battleOver: boolean;
  winner?: Actor;
  events: GameEvent[];
}

export type GameEvent =
  | "PLAYER_CRITICAL"
  | "BOT_CRITICAL"
  | "PLAYER_DEFENDED"
  | "BOT_DEFENDED"
  | "PLAYER_USED_SPECIAL"
  | "BOT_USED_SPECIAL"
  | "PLAYER_LOW_HP"
  | "BOT_LOW_HP"
  | "PLAYER_NO_MANA"
  | "BATTLE_OVER";

export interface BattleState {
  battleId: number;
  turn: number;
  playerClass: CharacterClass;
  botClass: CharacterClass;
  playerStats: CharacterStats;
  botStats: CharacterStats;
  playerDefending: boolean;
  botDefending: boolean;
}