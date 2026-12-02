export type ThemeMode = 'system' | 'light' | 'dark';

export type ActiveTab = 'hub' | 'players' | 'words' | 'tutorials' | 'settings';
export type ActiveGame = 'none' | 'spy' | 'pantomime' | 'dowr' | 'codenames';
export type GameFilterType = 'spy' | 'pantomime' | 'dowr' | 'codenames';

export interface Player {
  id: string;
  name: string;
  isActive: boolean;
  avatarId: number;
}

export interface WordItem {
  id: string;
  text: string;
  selected: boolean;
  isCustom?: boolean;
  difficulty?: 'easy' | 'medium' | 'hard' | 'proverb';
}

export interface WordCategory {
  id: string;
  name: string;
  gameType: GameFilterType;
  enabled: boolean;
  words: WordItem[];
  isCustom?: boolean;
}

export type RoleTeam = 'citizen' | 'spy' | 'independent';

export interface SpyRole {
  id: string;
  name: string;
  team: RoleTeam;
  teamLabel: string;
  isSecret: boolean;
  isSecretLabel: string;
  hasWordAccess: 'yes' | 'no' | 'wrong' | 'category';
  wordAccessLabel: string;
  ability: string;
  goal: string;
  playStyle: string[];
  winCondition: string[];
  exceptions: string[];
  interactions: string[];
  note?: string;
  allowedScenarios: string[];
  minPlayers: number;
}

export interface SpyScenario {
  id: string;
  name: string;
  description: string;
  howToPlay: string[];
  recommendedPlayers: string;
  requiredRolesLabel: string;
  forbiddenRolesLabel: string;
  keyTip: string;
  roleIds: string[];
  discussionMinutes?: number;
}

export interface AssignedPlayerRole {
  playerId: string;
  playerName: string;
  role: SpyRole;
  seen: boolean;
  secretWord: string;
  displayWord: string; // Can be actual word, wrong word (for Tabar), category (for Faribkar), or empty
  extraInfo: string; // e.g. for Spy Boss (other spies), Tabarkesh (who is Tabar), Zendanbanan (partner), Harley (who is Joker)
  isEliminated: boolean;
}

export type PantomimeModeId =
  | 'classic'
  | 'speed'
  | 'free'
  | 'boom5'
  | 'sound'
  | 'battle';

export interface PantomimeTeam {
  id: string;
  name: string;
  score: number;
  emblemId: number;
  memberNames: string[];
  status?: 'pending' | 'played' | 'eliminated';
  foulsCount?: number;
}

export type DowrModeId = 'classic_bomb' | 'dowr_plus';

export interface DowrTeam {
  id: string;
  name: string;
  colorHex: string;
  colorClass: string;
  player1Name: string;
  player2Name: string;
  score: number;
  explosions: number;
}

export type CodenamesModeId = 'single_phone' | 'two_phones_sync' | 'duet';
export type CodenamesCardRole = 'red' | 'blue' | 'neutral' | 'assassin' | 'green';
export type CodenamesDeckType = 'words' | 'pictures' | 'mixed';
export type CodenamesGridSize = '5x5' | '5x4';
export type CodenamesStartingTeamOption = 'random' | 'blue' | 'red';

export interface CodenamesCard {
  index: number;
  word: string;
  role: CodenamesCardRole;
  revealed: boolean;
  revealedBy?: 'red' | 'blue' | 'green';
  cardType?: 'word' | 'picture';
  pictureId?: number;
  pictureTitleFa?: string;
  pictureCategoryFa?: string;
  pictureSubjectEn?: string;
  coverVariant?: number; // 0..3 for distinct illustrated agent/bystander portraits
}

export interface CodenamesClueLogItem {
  id: string;
  team: 'red' | 'blue' | 'green';
  word: string;
  countLabel: string; // '0', '1'..'9', '∞'
  maxGuesses: number | 'unlimited';
  timestamp: string;
  targetCardIndices?: number[];
}

export interface AppSettings {
  theme: ThemeMode;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  wakeLockEnabled: boolean;
  // Spy defaults
  spyCountMode: 'manual' | 'auto';
  spyManualCount: number;
  spyDiscussionMinutes: number;
  spyRounds: number;
  spyMode: 'classic' | 'pro';
  spyScenarioId: string;
  spyEnabledRoles: string[];
  // Pantomime defaults
  pantomimeRounds: number;
  pantomimeTurnMinutes: number;
  pantomimeTimeMode?: 'auto' | 'manual';
  pantomimeManualSeconds?: number;
  pantomimeSaveTimeBonus: boolean;
  pantomimeMode: PantomimeModeId;
  // Dowr defaults
  dowrMode: DowrModeId;
  dowrTimerSeconds: number;
  dowrHiddenTimer: boolean;
  dowrPenaltySeconds: number;
  // Codenames defaults
  codenamesMode?: CodenamesModeId;
  codenamesTimerEnabled?: boolean;
  codenamesTimerSeconds?: number;
  codenamesSpymasterSeconds?: number;
  codenamesOperativeSeconds?: number;
  codenamesColorblindMode?: boolean;
  codenamesLandscapeBoard?: boolean;
  codenamesDuetTurns?: number;
}

