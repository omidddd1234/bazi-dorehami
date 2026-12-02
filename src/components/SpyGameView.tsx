import React, { useState } from 'react';
import { assetUrl } from '../utils/assetPath';
import {
  Plus,
  Minus,
  Users,
  Eye,
  EyeOff,
  Check,
  ShieldAlert,
  Vote,
  HelpCircle,
  Settings,
  RotateCcw,
  Trophy,
  Search,
  AlertCircle,
  ArrowRight,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AppSettings,
  AssignedPlayerRole,
  Player,
  WordCategory,
} from '../types';
import { SPY_ROLES, SPY_SCENARIOS } from '../data/spyRolesData';
import {
  calculateStandardSpyCount,
  distributeSpyRoles,
  pickNonRepeatingWord,
} from '../utils/gameLogic';
import { RolePortraitSVG, SpyPartyCrestSVG } from './SvgArtworks';
import { SmartTimer } from './SmartTimer';
import { PlayersManager } from './PlayersManager';
import { SoundEngine } from '../utils/soundEngine';

interface SpyGameViewProps {
  players: Player[];
  onChangePlayers: (updated: Player[]) => void;
  categories: WordCategory[];
  usedWordsHistory: string[];
  onUpdateUsedHistory: (history: string[]) => void;
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onOpenWordsSettings: () => void;
  onOpenTutorial: () => void;
  onExitToHub: () => void;
}

type SpyPhase = 'setup' | 'distribute' | 'discussion' | 'voting' | 'spy_guess' | 'result';

export const SpyGameView: React.FC<SpyGameViewProps> = ({
  players,
  onChangePlayers,
  categories,
  usedWordsHistory,
  onUpdateUsedHistory,
  settings,
  onUpdateSettings,
  onOpenWordsSettings,
  onOpenTutorial,
  onExitToHub,
}) => {
  const [phase, setPhase] = useState<SpyPhase>('setup');
  const [showPlayersModal, setShowPlayersModal] = useState(false);
  const [showRolesPicker, setShowRolesPicker] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Active game round state
  const [currentRound, setCurrentRound] = useState(1);
  const [assignments, setAssignments] = useState<AssignedPlayerRole[]>([]);
  const [revealingPlayerId, setRevealingPlayerId] = useState<string | null>(null);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [secretWord, setSecretWord] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [timerRunning, setTimerRunning] = useState(false);

  // Detective Inquiry & Voting state
  const [detectiveUsed, setDetectiveUsed] = useState(false);
  const [detectiveTargetId, setDetectiveTargetId] = useState<string | null>(null);
  const [selectedVotePlayerId, setSelectedVotePlayerId] = useState<string | null>(null);
  const [spyGuessInput, setSpyGuessInput] = useState('');
  const [winnerTeam, setWinnerTeam] = useState<'citizen' | 'spy' | 'independent' | null>(null);
  const [winnerReason, setWinnerReason] = useState('');

  const activePlayers = players.filter((p) => p.isActive);
  const playerCount = activePlayers.length;
  const effectiveSpyCount =
    settings.spyCountMode === 'auto'
      ? calculateStandardSpyCount(playerCount)
      : Math.min(settings.spyManualCount, Math.max(1, playerCount - 1));

  const adjustPlayerCount = (delta: number) => {
    SoundEngine.playClick();
    const target = Math.max(3, Math.min(30, playerCount + delta));
    if (target === playerCount) return;

    if (target > playerCount) {
      // Activate inactive players first, or create new players
      const updated = [...players];
      let currentActive = playerCount;
      for (let i = 0; i < updated.length && currentActive < target; i++) {
        if (!updated[i].isActive) {
          updated[i] = { ...updated[i], isActive: true };
          currentActive++;
        }
      }
      while (currentActive < target) {
        const nextNum = updated.length + 1;
        updated.push({
          id: `player_auto_${Date.now()}_${nextNum}`,
          name: `بازیکن ${nextNum}`,
          isActive: true,
          avatarId: nextNum % 6,
        });
        currentActive++;
      }
      onChangePlayers(updated);
    } else {
      // Deactivate from the end
      const updated = [...players];
      let currentActive = playerCount;
      for (let i = updated.length - 1; i >= 0 && currentActive > target; i--) {
        if (updated[i].isActive) {
          updated[i] = { ...updated[i], isActive: false };
          currentActive--;
        }
      }
      onChangePlayers(updated);
    }
  };

  const adjustSpyCount = (delta: number) => {
    SoundEngine.playClick();
    const maxSpies = Math.max(1, playerCount - 1);
    const next = Math.max(1, Math.min(maxSpies, effectiveSpyCount + delta));
    onUpdateSettings({
      spyCountMode: 'manual',
      spyManualCount: next,
    });
  };

  const handleSelectScenario = (scenarioId: string) => {
    SoundEngine.playClick();
    const scen = SPY_SCENARIOS.find((s) => s.id === scenarioId);
    if (!scen) return;
    onUpdateSettings({
      spyScenarioId: scenarioId,
      spyMode: scenarioId === 'classic' ? 'classic' : 'pro',
      spyEnabledRoles: scen.roleIds,
      ...(scen.discussionMinutes ? { spyDiscussionMinutes: scen.discussionMinutes } : {}),
    });
  };

  const toggleRoleEnabled = (roleId: string) => {
    if (roleId === 'citizen_normal' || roleId === 'spy_normal') return;
    SoundEngine.playClick();
    const exists = settings.spyEnabledRoles.includes(roleId);
    const updated = exists
      ? settings.spyEnabledRoles.filter((id) => id !== roleId)
      : [...settings.spyEnabledRoles, roleId];
    onUpdateSettings({
      spyMode: 'pro',
      spyEnabledRoles: updated,
    });
  };

  const handleStartNewRound = () => {
    SoundEngine.playSuccess();
    const spyCategories = categories.filter((c) => c.gameType === 'spy');
    const picked = pickNonRepeatingWord(spyCategories, usedWordsHistory);
    onUpdateUsedHistory(picked.updatedHistory);

    const distributed = distributeSpyRoles({
      players: activePlayers,
      spyCount: effectiveSpyCount,
      mode: settings.spyMode,
      enabledRoleIds: settings.spyEnabledRoles,
      allRoles: SPY_ROLES,
      secretWord: picked.word,
      similarWord: picked.similarWord,
      categoryName: picked.categoryName,
    });

    setSecretWord(picked.word);
    setCategoryName(picked.categoryName);
    setAssignments(distributed);
    setRevealingPlayerId(null);
    setIsCardFlipped(false);
    setDetectiveUsed(false);
    setDetectiveTargetId(null);
    setSelectedVotePlayerId(null);
    setSpyGuessInput('');
    setWinnerTeam(null);
    setWinnerReason('');
    setPhase('distribute');
  };

  const handleOpenRoleCard = (playerId: string) => {
    const target = assignments.find((a) => a.playerId === playerId);
    if (!target || target.seen) return;
    SoundEngine.playClick();
    setRevealingPlayerId(playerId);
    setIsCardFlipped(false);
  };

  const handleConfirmSeenAndHide = () => {
    if (!revealingPlayerId) return;
    SoundEngine.playClick();
    setAssignments((prev) =>
      prev.map((a) => (a.playerId === revealingPlayerId ? { ...a, seen: true } : a))
    );
    setRevealingPlayerId(null);
    setIsCardFlipped(false);
  };

  const allSeen = assignments.length > 0 && assignments.every((a) => a.seen);

  const handleEliminatePlayer = (targetId: string) => {
    const target = assignments.find((a) => a.playerId === targetId);
    if (!target) return;
    SoundEngine.playClick();

    // Check if Joker was voted out!
    const remainingSpiesBefore = assignments.filter(
      (a) => !a.isEliminated && a.role.team === 'spy'
    );
    if (target.role.id === 'ind_joker' && remainingSpiesBefore.length >= 1) {
      SoundEngine.playAlarmExplosion();
      setWinnerTeam('independent');
      setWinnerReason(
        `«${target.playerName}» دارای نقش مستقل «جوکر» بود و با رأی شهروندان حذف شد! طبق قوانین، جوکر (و هارلی کوئین در صورت حضور) برنده کل بازی شدند!`
      );
      setPhase('result');
      return;
    }

    const updated = assignments.map((a) =>
      a.playerId === targetId ? { ...a, isEliminated: true } : a
    );
    setAssignments(updated);
    setSelectedVotePlayerId(null);

    const alive = updated.filter((a) => !a.isEliminated);
    const aliveSpies = alive.filter((a) => a.role.team === 'spy');
    const aliveMotaham = alive.find((a) => a.role.id === 'ind_motaham');

    if (aliveSpies.length === 0) {
      SoundEngine.playAlarmExplosion();
      setWinnerTeam('citizen');
      setWinnerReason('تمام جاسوس‌ها شناسایی و حذف شدند! تیم شهروندان برنده بازی شد.');
      setPhase('result');
      return;
    }

    // Check final 3 players condition (Matches FAQ #2 and #3)
    if (alive.length <= 3) {
      SoundEngine.playAlarmExplosion();
      if (aliveMotaham) {
        setWinnerTeam('independent');
        setWinnerReason(
          `بازی به ۳ نفر پایانی رسید و «${aliveMotaham.playerName}» با نقش مستقل «متهم» در جمع باقی ماند و به تنهایی برنده کل بازی شد!`
        );
      } else {
        setWinnerTeam('spy');
        setWinnerReason(
          'تعداد بازیکنان به ۳ نفر پایانی رسید و جاسوس هنوز در بازی حضور دارد؛ تیم جاسوس برنده بازی شد!'
        );
      }
      setPhase('result');
    } else {
      // Return to discussion for next round
      setCurrentRound((r) => Math.min(settings.spyRounds, r + 1));
      setPhase('discussion');
      setTimerRunning(true);
    }
  };

  const handleSubmitSpyGuess = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedGuess = spyGuessInput.trim();
    if (!cleanedGuess) return;

    if (cleanedGuess === secretWord.trim()) {
      setWinnerTeam('spy');
      setWinnerReason(`جاسوس کلمه رمز («${secretWord}») را کاملاً درست حدس زد و تیم جاسوس برنده شد!`);
    } else {
      setWinnerTeam('citizen');
      setWinnerReason(
        `جاسوس کلمه «${cleanedGuess}» را حدس زد که اشتباه بود (کلمه رمز اصلی: «${secretWord}»). تیم شهروندان برنده شد!`
      );
    }
    SoundEngine.playAlarmExplosion();
    setPhase('result');
  };

  const revealingAssignment = assignments.find((a) => a.playerId === revealingPlayerId);

  return (
    <div className="max-w-3xl mx-auto py-4 px-4 pb-24">
      {/* Top Bar inside Game with Back Button Guard & Sound Toggle */}
      <div className="flex items-center justify-between mb-4 gap-2">
        <button
          type="button"
          onClick={() => {
            SoundEngine.playClick();
            if (phase !== 'setup' && phase !== 'result') {
              setShowExitConfirm(true);
            } else {
              onExitToHub();
            }
          }}
          className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white/80 dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>لابی بازی دورهمی</span>
        </button>

        <div className="flex items-center gap-2">
          {phase !== 'setup' && (
            <div className="text-xs font-bold text-[#115738] dark:text-[#D4AF37] tabular-nums">
              دور {currentRound} از {settings.spyRounds}
            </div>
          )}

          <button
            type="button"
            data-testid="spy-sound-toggle-btn"
            onClick={() => {
              const nextSound = !settings.soundEnabled;
              SoundEngine.soundEnabled = nextSound;
              if (nextSound) SoundEngine.playClick();
              onUpdateSettings({ soundEnabled: nextSound });
            }}
            aria-label={settings.soundEnabled ? 'بستن صدا' : 'باز کردن صدا'}
            title={settings.soundEnabled ? 'بستن صدا' : 'باز کردن صدا'}
            className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              settings.soundEnabled
                ? 'bg-white/90 dark:bg-[#16161D] border-[#115738]/40 dark:border-[#D4AF37]/40 text-[#115738] dark:text-[#D4AF37]'
                : 'bg-stone-200/80 dark:bg-stone-800/80 border-stone-300 dark:border-stone-700 text-stone-500 dark:text-stone-400'
            }`}
          >
            {settings.soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
            <span>{settings.soundEnabled ? 'صدا: روشن' : 'صدا: خاموش'}</span>
          </button>
        </div>
      </div>

      {/* PHASE 1: SETUP SCREEN (Exact Match to Screenshot 3) */}
      {phase === 'setup' && (
        <div className="flex flex-col items-center">
          {/* Official Spy Profile Card Emblem */}
          <div className="w-32 h-40 sm:w-36 sm:h-44 rounded-3xl overflow-hidden border-2 border-[#D4AF37] shadow-xl mb-3 bg-[#0D1117]">
            <img
              src={assetUrl('assets/app/spy-cover.jpg')}
              alt="نمایه بازی جاسوس"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-top block"
            />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1A1F1C] dark:text-[#F5F2EB] text-center">
            بازی جاسوس
          </h1>
          <p className="text-sm sm:text-base text-stone-600 dark:text-stone-400 mt-1 mb-6 text-center">
            می‌توانید جاسوس را پیدا کنید؟
          </p>

          {/* Main Game Settings Box (Matches Screenshot 3) */}
          <div className="w-full rounded-[28px] bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/40 p-5 sm:p-7 shadow-sm mb-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base sm:text-lg font-bold text-[#115738] dark:text-[#D4AF37]">
                تنظیمات بازی
              </h2>
              <button
                type="button"
                onClick={() => {
                  SoundEngine.playClick();
                  setShowPlayersModal(true);
                }}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#115738]/10 dark:bg-[#D4AF37]/15 text-[#115738] dark:text-[#D4AF37] text-xs font-bold flex items-center gap-1.5 hover:bg-[#115738]/20 transition cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>ویرایش اسامی بازیکنان ({playerCount} نفر)</span>
              </button>
            </div>

            {/* Row 1: Players (بازیکنان) */}
            <div className="py-4 border-b border-stone-200/80 dark:border-stone-800 flex items-center justify-between">
              <span className="text-base sm:text-lg font-bold text-[#1A1F1C] dark:text-[#F5F2EB]">
                بازیکنان
              </span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => adjustPlayerCount(1)}
                  aria-label="افزایش تعداد بازیکنان"
                  className="w-12 h-12 rounded-2xl bg-white dark:bg-[#22222C] border border-stone-300 dark:border-stone-700 flex items-center justify-center text-stone-800 dark:text-stone-200 hover:border-[#115738] transition cursor-pointer"
                >
                  <Plus className="w-5 h-5" />
                </button>
                <span className="w-10 text-center text-xl font-black text-[#115738] dark:text-[#D4AF37] tabular-nums">
                  {playerCount}
                </span>
                <button
                  type="button"
                  onClick={() => adjustPlayerCount(-1)}
                  aria-label="کاهش تعداد بازیکنان"
                  className="w-12 h-12 rounded-2xl bg-white dark:bg-[#22222C] border border-stone-300 dark:border-stone-700 flex items-center justify-center text-stone-800 dark:text-stone-200 hover:border-[#115738] transition cursor-pointer"
                >
                  <Minus className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Row 2: Spies (جاسوس‌ها) */}
            <div className="py-4 border-b border-stone-200/80 dark:border-stone-800 flex items-center justify-between">
              <div>
                <span className="text-base sm:text-lg font-bold text-[#1A1F1C] dark:text-[#F5F2EB] block">
                  جاسوس‌ها
                </span>
                <button
                  type="button"
                  onClick={() => {
                    SoundEngine.playClick();
                    onUpdateSettings({
                      spyCountMode: settings.spyCountMode === 'auto' ? 'manual' : 'auto',
                    });
                  }}
                  className="text-xs font-bold text-[#115738] dark:text-[#D4AF37] underline mt-0.5 cursor-pointer"
                >
                  {settings.spyCountMode === 'auto'
                    ? 'حالت خودکار استاندارد (فعال)'
                    : 'تغییر به حالت خودکار استاندارد'}
                </button>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => adjustSpyCount(1)}
                  aria-label="افزایش تعداد جاسوس‌ها"
                  className="w-12 h-12 rounded-2xl bg-white dark:bg-[#22222C] border border-stone-300 dark:border-stone-700 flex items-center justify-center text-stone-800 dark:text-stone-200 hover:border-[#115738] transition cursor-pointer"
                >
                  <Plus className="w-5 h-5" />
                </button>
                <span className="w-10 text-center text-xl font-black text-[#115738] dark:text-[#D4AF37] tabular-nums">
                  {effectiveSpyCount}
                </span>
                <button
                  type="button"
                  onClick={() => adjustSpyCount(-1)}
                  aria-label="کاهش تعداد جاسوس‌ها"
                  className="w-12 h-12 rounded-2xl bg-white dark:bg-[#22222C] border border-stone-300 dark:border-stone-700 flex items-center justify-center text-stone-800 dark:text-stone-200 hover:border-[#115738] transition cursor-pointer"
                >
                  <Minus className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Row 3: Discussion Time (بحث) */}
            <div className="py-4 border-b border-stone-200/80 dark:border-stone-800 flex items-center justify-between">
              <span className="text-base sm:text-lg font-bold text-[#1A1F1C] dark:text-[#F5F2EB]">
                بحث
              </span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    SoundEngine.playClick();
                    onUpdateSettings({
                      spyDiscussionMinutes: Math.min(30, settings.spyDiscussionMinutes + 1),
                    });
                  }}
                  aria-label="افزایش زمان بحث"
                  className="w-12 h-12 rounded-2xl bg-white dark:bg-[#22222C] border border-stone-300 dark:border-stone-700 flex items-center justify-center text-stone-800 dark:text-stone-200 hover:border-[#115738] transition cursor-pointer"
                >
                  <Plus className="w-5 h-5" />
                </button>
                <span className="min-w-[74px] text-center text-lg font-black text-[#115738] dark:text-[#D4AF37] tabular-nums">
                  {settings.spyDiscussionMinutes} دقیقه
                </span>
                <button
                  type="button"
                  onClick={() => {
                    SoundEngine.playClick();
                    onUpdateSettings({
                      spyDiscussionMinutes: Math.max(1, settings.spyDiscussionMinutes - 1),
                    });
                  }}
                  aria-label="کاهش زمان بحث"
                  className="w-12 h-12 rounded-2xl bg-white dark:bg-[#22222C] border border-stone-300 dark:border-stone-700 flex items-center justify-center text-stone-800 dark:text-stone-200 hover:border-[#115738] transition cursor-pointer"
                >
                  <Minus className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Row 4: Rounds (تعداد دور) */}
            <div className="pt-4 flex items-center justify-between">
              <span className="text-base sm:text-lg font-bold text-[#1A1F1C] dark:text-[#F5F2EB]">
                تعداد دور
              </span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    SoundEngine.playClick();
                    onUpdateSettings({
                      spyRounds: Math.min(10, settings.spyRounds + 1),
                    });
                  }}
                  aria-label="افزایش تعداد دور"
                  className="w-12 h-12 rounded-2xl bg-white dark:bg-[#22222C] border border-stone-300 dark:border-stone-700 flex items-center justify-center text-stone-800 dark:text-stone-200 hover:border-[#115738] transition cursor-pointer"
                >
                  <Plus className="w-5 h-5" />
                </button>
                <span className="w-10 text-center text-xl font-black text-[#115738] dark:text-[#D4AF37] tabular-nums">
                  {settings.spyRounds}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    SoundEngine.playClick();
                    onUpdateSettings({
                      spyRounds: Math.max(1, settings.spyRounds - 1),
                    });
                  }}
                  aria-label="کاهش تعداد دور"
                  className="w-12 h-12 rounded-2xl bg-white dark:bg-[#22222C] border border-stone-300 dark:border-stone-700 flex items-center justify-center text-stone-800 dark:text-stone-200 hover:border-[#115738] transition cursor-pointer"
                >
                  <Minus className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Game Mode & 8 Scenarios Box (کلاسیک یا حرفه‌ای با ۲۴ نقش) */}
          <div className="w-full rounded-[28px] bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/40 p-5 mb-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-sm font-bold text-[#1A1F1C] dark:text-[#F5F2EB]">
                حالت بازی و سناریو:
              </span>
              <button
                type="button"
                onClick={() => {
                  SoundEngine.playClick();
                  setShowRolesPicker(!showRolesPicker);
                }}
                className="text-xs font-bold text-[#115738] dark:text-[#D4AF37] underline cursor-pointer"
              >
                {showRolesPicker ? 'بستن انتخاب دستی نقش‌ها' : 'شخصی‌سازی ۲۴ نقش حرفه‌ای'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SPY_SCENARIOS.map((scen) => {
                const isSelected = settings.spyScenarioId === scen.id;
                return (
                  <button
                    key={scen.id}
                    type="button"
                    onClick={() => handleSelectScenario(scen.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black border-[#115738] dark:border-[#D4AF37]'
                        : 'bg-white dark:bg-[#22222B] text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-[#115738]'
                    }`}
                  >
                    {scen.name}
                  </button>
                );
              })}
            </div>

            {/* Custom 24 Roles Picker Drawer */}
            {showRolesPicker && (
              <div className="mt-4 pt-4 border-t border-stone-200 dark:border-stone-800">
                <p className="text-xs text-stone-600 dark:text-stone-400 mb-3">
                  نقش‌های مورد نظر خود را برای حضور در بازی تیک بزنید:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-1">
                  {SPY_ROLES.map((role) => {
                    const checked =
                      role.id === 'citizen_normal' ||
                      role.id === 'spy_normal' ||
                      settings.spyEnabledRoles.includes(role.id);
                    return (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => toggleRoleEnabled(role.id)}
                        className={`p-2.5 rounded-xl border text-right flex items-center justify-between text-xs font-bold cursor-pointer ${
                          checked
                            ? 'bg-[#115738]/15 dark:bg-[#D4AF37]/20 border-[#115738] dark:border-[#D4AF37] text-[#115738] dark:text-[#FCE79C]'
                            : 'bg-white/60 dark:bg-[#1E1E26] border-stone-200 dark:border-stone-800 text-stone-500'
                        }`}
                      >
                        <span className="truncate">{role.name}</span>
                        {checked && <Check className="w-4 h-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Primary Action Buttons matching Screenshot 3 */}
          <button
            type="button"
            data-start="true"
            onClick={handleStartNewRound}
            className="w-full min-h-[58px] rounded-2xl bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black text-lg font-bold shadow-lg hover:opacity-95 active:scale-[0.99] transition cursor-pointer mb-3.5"
          >
            شروع بازی
          </button>

          <div className="w-full grid grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => {
                SoundEngine.playClick();
                onOpenTutorial();
              }}
              className="min-h-[52px] rounded-2xl bg-[#F6F4EC] dark:bg-[#16161D] border border-stone-300 dark:border-[#D4AF37]/40 text-stone-800 dark:text-[#F5F2EB] font-bold text-sm sm:text-base hover:bg-white transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>راهنما</span>
            </button>
            <button
              type="button"
              onClick={() => {
                SoundEngine.playClick();
                onOpenWordsSettings();
              }}
              className="min-h-[52px] rounded-2xl bg-[#F6F4EC] dark:bg-[#16161D] border border-stone-300 dark:border-[#D4AF37]/40 text-stone-800 dark:text-[#F5F2EB] font-bold text-sm sm:text-base hover:bg-white transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Settings className="w-4 h-4" />
              <span>تنظیمات بازی</span>
            </button>
          </div>
        </div>
      )}

      {/* PHASE 2: TWO-STEP ROLE DISTRIBUTION (Anti-Leak Pass-and-Play) */}
      {phase === 'distribute' && (
        <div className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/40 p-6 shadow-md">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-[#1A1F1C] dark:text-[#F5F2EB]">
              پخش مخفیانه نقش‌ها
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
              گوشی را نوبتی بین بازیکنان بچرخانید. هر بازیکن روی نام خود ضربه می‌زند، نقش خود را می‌بیند و قبل از دادن گوشی به نفر بعد، آن را پنهان می‌کند.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {assignments.map((item, idx) => (
              <button
                key={item.playerId}
                type="button"
                disabled={item.seen}
                onClick={() => handleOpenRoleCard(item.playerId)}
                className={`min-h-[60px] p-4 rounded-2xl border flex items-center justify-between transition ${
                  item.seen
                    ? 'bg-stone-200/70 dark:bg-[#121217] border-stone-300 dark:border-stone-800 text-stone-400 cursor-not-allowed'
                    : 'bg-white dark:bg-[#22222C] border-[#115738] dark:border-[#D4AF37] text-[#1A1F1C] dark:text-[#F5F2EB] hover:shadow-md cursor-pointer'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-[#115738]/15 dark:bg-[#D4AF37]/20 text-[#115738] dark:text-[#D4AF37] font-bold text-xs flex items-center justify-center tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="text-base font-bold">{item.playerName}</span>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-bold">
                  {item.seen ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>نقش دیده شد</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4 text-[#115738] dark:text-[#D4AF37]" />
                      <span className="text-[#115738] dark:text-[#D4AF37]">مشاهده نقش</span>
                    </>
                  )}
                </div>
              </button>
            ))}
          </div>

          {allSeen && (
            <button
              type="button"
              onClick={() => {
                SoundEngine.playSuccess();
                setPhase('discussion');
                setTimerRunning(true);
              }}
              className="w-full min-h-[56px] rounded-2xl bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black text-base font-bold shadow-lg cursor-pointer"
            >
              همه نقش‌ها را دیدند — شروع تایمر بحث!
            </button>
          )}
        </div>
      )}

      {/* 3D Role Reveal Modal (Two-Step Guard) */}
      {revealingAssignment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl border-[3px] border-[#D4AF37] bg-[#0D0D0F] text-white p-6 shadow-2xl text-center">
            <div className="text-xs font-bold text-[#D4AF37] mb-1">
              نوبت مشاهده خصوصی
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">
              {revealingAssignment.playerName}
            </h3>

            {!isCardFlipped ? (
              <div className="py-10 px-4 rounded-2xl bg-[#181820] border border-[#D4AF37]/40 mb-6">
                <Eye className="w-14 h-14 text-[#D4AF37] mx-auto mb-3" />
                <p className="text-sm text-stone-300 mb-6">
                  مطمئن شوید هیچ‌کس دیگری به صفحه گوشی نگاه نمی‌کند.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    SoundEngine.playClick();
                    setIsCardFlipped(true);
                  }}
                  className="min-h-[52px] px-8 rounded-2xl bg-[#D4AF37] text-black font-bold text-sm cursor-pointer"
                >
                  نمایش کارت نقش و کلمه رمز
                </button>
              </div>
            ) : (
              <div className="mb-4 text-right max-h-[72vh] overflow-y-auto pr-1">
                <div className="relative rounded-2xl overflow-hidden border-2 border-[#D4AF37] aspect-square max-h-[260px] mx-auto mb-4">
                  <RolePortraitSVG
                    roleId={
                      revealingAssignment.role.id === 'citizen_tabar'
                        ? 'citizen_normal'
                        : revealingAssignment.role.id
                    }
                    team={revealingAssignment.role.team}
                    className="w-full h-full"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent p-4">
                    <div className="text-xs font-bold text-[#D4AF37]">
                      {revealingAssignment.role.teamLabel}
                    </div>
                    <div className="text-2xl font-bold text-[#FCE79C]">
                      {/* Tabar thinks they are a normal citizen! */}
                      نقش شما:{' '}
                      {revealingAssignment.role.id === 'citizen_tabar'
                        ? 'شهروند عادی'
                        : revealingAssignment.role.name}
                    </div>
                  </div>
                </div>

                {/* Secret Word Box */}
                <div className="p-4 rounded-2xl bg-[#1A2E26] border border-[#34D399]/50 text-center mb-3">
                  <div className="text-xs text-stone-300 mb-1">کلمه رمز این دور:</div>
                  <div className="text-2xl font-black text-[#FCE79C]">
                    {revealingAssignment.displayWord}
                  </div>
                </div>

                {/* Full Card Details & Strategy Guide inside the player's card */}
                {(() => {
                  const shownRole =
                    revealingAssignment.role.id === 'citizen_tabar'
                      ? SPY_ROLES.find((r) => r.id === 'citizen_normal') || revealingAssignment.role
                      : revealingAssignment.role;
                  return (
                    <div className="p-4 rounded-2xl bg-white/5 border border-[#D4AF37]/30 text-xs sm:text-sm leading-relaxed text-stone-200 space-y-2.5">
                      <div>
                        <strong className="text-[#FCE79C]">توانایی خاص: </strong>
                        {shownRole.ability}
                      </div>
                      {revealingAssignment.extraInfo && (
                        <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 font-bold">
                          اطلاعات محرمانه نقش شما: {revealingAssignment.extraInfo}
                        </div>
                      )}
                      <div className="pt-2 border-t border-white/10">
                        <strong className="text-[#FCE79C]">هدف شما: </strong>
                        {shownRole.goal}
                      </div>
                      <div className="pt-2 border-t border-white/10">
                        <div className="font-bold text-[#FCE79C] mb-1">نحوه بازیگری و تکنیک نقش:</div>
                        <ul className="space-y-1 text-stone-300">
                          {shownRole.playStyle.map((tip, idx) => (
                            <li key={idx}>• {tip}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="pt-2 border-t border-white/10">
                        <div className="font-bold text-[#FCE79C] mb-1">استثناها و قوانین کارت:</div>
                        <ul className="space-y-1 text-stone-300">
                          {shownRole.exceptions.map((ex, idx) => (
                            <li key={idx}>• {ex}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  );
                })()}

                <button
                  type="button"
                  onClick={handleConfirmSeenAndHide}
                  className="mt-5 w-full min-h-[54px] rounded-2xl bg-[#115738] border border-[#34D399] text-white font-bold text-base flex items-center justify-center gap-2 cursor-pointer sticky bottom-0 shadow-xl"
                >
                  <EyeOff className="w-5 h-5" />
                  <span>دیدم و پنهان کن (تحویل به نفر بعد)</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PHASE 3: DISCUSSION & TIMER */}
      {phase === 'discussion' && (
        <div className="space-y-5">
          <SmartTimer
            initialSeconds={settings.spyDiscussionMinutes * 60}
            isRunning={timerRunning}
            onToggleRun={() => setTimerRunning((r) => !r)}
            onTimeUp={() => {
              setTimerRunning(false);
              setPhase('voting');
            }}
            urgentThresholdSeconds={10}
            extraTimeOptions={[30, 60]}
            label="زمان بحث و پرسش‌وپاسخ"
          />

          {/* Questioning Order & Alive Players */}
          <div className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/40 p-5">
            <h3 className="text-lg font-bold mb-2">
              ترتیب پرسش‌کنندگان و بازیکنان حاضر ({assignments.filter((a) => !a.isEliminated).length} نفر)
            </h3>
            <p className="text-xs text-stone-600 dark:text-stone-400 mb-4">
              سؤالات دوگزینه‌ای بپرسید تا بدون لو دادن کلمه، جاسوس را به دام بیندازید.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {assignments.map((a, idx) => (
                <div
                  key={a.playerId}
                  className={`p-3 rounded-2xl border flex items-center justify-between text-sm font-bold ${
                    a.isEliminated
                      ? 'bg-red-950/20 border-red-800/30 text-stone-400 line-through opacity-55'
                      : 'bg-white dark:bg-[#22222C] border-stone-200 dark:border-stone-700'
                  }`}
                >
                  <span>
                    {idx + 1}. {a.playerName}
                  </span>
                  {a.role.id === 'citizen_bazjoo' && !a.isEliminated && (
                    <span className="text-xs text-[#115738] dark:text-[#D4AF37]">
                      بازجو
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Detective Inquiry Action if Detective is enabled */}
            {settings.spyMode === 'pro' &&
              assignments.some((a) => a.role.id === 'citizen_karagah' && !a.isEliminated) && (
                <div className="mt-5 pt-4 border-t border-stone-200 dark:border-stone-800">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#115738] dark:text-[#D4AF37]">
                      <Search className="w-4 h-4" />
                      <span>قابلیت ویژه کارآگاه (۱ بار استعلام مخفی در بازی):</span>
                    </div>
                    {!detectiveUsed ? (
                      <div className="flex flex-wrap gap-1.5">
                        {assignments
                          .filter((a) => !a.isEliminated)
                          .map((a) => (
                            <button
                              key={a.playerId}
                              type="button"
                              onClick={() => {
                                SoundEngine.playClick();
                                setDetectiveTargetId(a.playerId);
                                setDetectiveUsed(true);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#252530] border border-[#115738]/40 dark:border-[#D4AF37]/40 text-xs font-bold cursor-pointer"
                            >
                              استعلام {a.playerName}
                            </button>
                          ))}
                      </div>
                    ) : (
                      <span className="text-xs text-stone-500">استعلام کارآگاه استفاده شد.</span>
                    )}
                  </div>
                  {detectiveTargetId && (
                    <div className="mt-3 p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs font-bold flex items-center justify-between">
                      <span>
                        نتیجه استعلام کارآگاه برای «
                        {assignments.find((a) => a.playerId === detectiveTargetId)?.playerName}»:
                        {' '}
                        {(() => {
                          const target = assignments.find((a) => a.playerId === detectiveTargetId);
                          if (!target) return '';
                          // Nofoozi (Infiltrator) appears as Citizen to Detective!
                          if (target.role.id === 'spy_nofoozi' || target.role.team === 'citizen') {
                            return 'شهروند است';
                          }
                          return 'مشکوک (جاسوس یا مستقل) است!';
                        })()}
                      </span>
                      <button
                        type="button"
                        onClick={() => setDetectiveTargetId(null)}
                        className="underline ml-2 cursor-pointer"
                      >
                        پنهان کردن نتیجه
                      </button>
                    </div>
                  )}
                </div>
              )}
          </div>

          {/* Action Buttons during Discussion */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => {
                SoundEngine.playClick();
                setTimerRunning(false);
                setPhase('voting');
              }}
              className="min-h-[54px] rounded-2xl bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Vote className="w-5 h-5" />
              <span>پایان بحث و شروع رأی‌گیری</span>
            </button>

            <button
              type="button"
              onClick={() => {
                SoundEngine.playClick();
                setTimerRunning(false);
                setPhase('spy_guess');
              }}
              className="min-h-[54px] rounded-2xl bg-red-700 text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-red-800 transition cursor-pointer"
            >
              <ShieldAlert className="w-5 h-5" />
              <span>حدس کلمه رمز توسط جاسوس</span>
            </button>
          </div>
        </div>
      )}

      {/* PHASE 4: VOTING & ELIMINATION */}
      {phase === 'voting' && (
        <div className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/40 p-6">
          <h2 className="text-2xl font-bold mb-2">مرحله رأی‌گیری و حذف مظنون</h2>
          <p className="text-sm text-stone-600 dark:text-stone-400 mb-5">
            بازیکنی که بیشترین رأی مشکوک بودن را آورده انتخاب کنید تا از بازی خارج شود.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {assignments
              .filter((a) => !a.isEliminated)
              .map((a) => (
                <button
                  key={a.playerId}
                  type="button"
                  onClick={() => {
                    SoundEngine.playClick();
                    setSelectedVotePlayerId(a.playerId);
                  }}
                  className={`min-h-[56px] px-4 rounded-2xl border text-right font-bold flex items-center justify-between cursor-pointer transition ${
                    selectedVotePlayerId === a.playerId
                      ? 'bg-red-600 text-white border-red-700'
                      : 'bg-white dark:bg-[#22222C] border-stone-200 dark:border-stone-700'
                  }`}
                >
                  <span>{a.playerName}</span>
                  {selectedVotePlayerId === a.playerId && <Check className="w-5 h-5" />}
                </button>
              ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={!selectedVotePlayerId}
              onClick={() => selectedVotePlayerId && handleEliminatePlayer(selectedVotePlayerId)}
              className="flex-1 min-h-[52px] rounded-2xl bg-red-600 disabled:opacity-40 text-white font-bold text-sm cursor-pointer"
            >
              حذف بازیکن انتخاب‌شده و استعلام وضعیت
            </button>
            <button
              type="button"
              onClick={() => {
                SoundEngine.playClick();
                setPhase('discussion');
                setTimerRunning(true);
              }}
              className="min-h-[52px] px-5 rounded-2xl bg-stone-200 dark:bg-stone-800 font-bold text-sm cursor-pointer"
            >
              لغو رأی‌گیری (شهردار / ادامه بحث)
            </button>
          </div>
        </div>
      )}

      {/* PHASE 5: SPY WORD GUESS */}
      {phase === 'spy_guess' && (
        <form
          onSubmit={handleSubmitSpyGuess}
          className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border-2 border-red-600 p-6"
        >
          <h2 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-2">
            حدس نهایی کلمه رمز توسط جاسوس
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-300 mb-4">
            اگر جاسوس کلمه رمز را درست حدس بزند، بلافاصله برنده می‌شود؛ اما اگر اشتباه بگوید، بازی به نفع شهروندان تمام می‌شود!
          </p>

          <input
            type="text"
            value={spyGuessInput}
            onChange={(e) => setSpyGuessInput(e.target.value)}
            placeholder="کلمه رمز را وارد کنید..."
            className="w-full min-h-[52px] px-4 rounded-2xl bg-white dark:bg-[#0D0D0F] border border-stone-300 dark:border-stone-700 text-base font-bold mb-4 focus:outline-none"
            autoFocus
          />

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              className="flex-1 min-h-[52px] rounded-2xl bg-red-600 text-white font-bold text-sm cursor-pointer"
            >
              ثبت حدس جاسوس
            </button>
            <button
              type="button"
              onClick={() => {
                SoundEngine.playAlarmExplosion();
                setWinnerTeam('spy');
                setWinnerReason(
                  `با توافق جمع، حدس شفاهی جاسوس برای کلمه «${secretWord}» صحیح اعلام شد!`
                );
                setPhase('result');
              }}
              className="min-h-[52px] px-4 rounded-2xl bg-amber-600 text-white font-bold text-xs cursor-pointer"
            >
              تأیید توافقی حدس شفاهی جاسوس
            </button>
            <button
              type="button"
              onClick={() => setPhase('discussion')}
              className="min-h-[52px] px-5 rounded-2xl bg-stone-200 dark:bg-stone-800 font-bold text-sm cursor-pointer"
            >
              بازگشت
            </button>
          </div>
        </form>
      )}

      {/* PHASE 6: END OF ROUND / GAME RESULT */}
      {phase === 'result' && (
        <div className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border-2 border-[#115738] dark:border-[#D4AF37] p-6 text-center shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-8 h-8" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold mb-2">
            {winnerTeam === 'citizen'
              ? 'پیروزی تیم شهروندان!'
              : winnerTeam === 'spy'
              ? 'پیروزی تیم جاسوس‌ها!'
              : 'پیروزی تیم مستقل!'}
          </h2>
          <p className="text-sm sm:text-base text-stone-700 dark:text-stone-300 max-w-lg mx-auto mb-5 leading-relaxed">
            {winnerReason}
          </p>

          <div className="p-4 rounded-2xl bg-white dark:bg-[#22222C] border border-stone-200 dark:border-stone-700 mb-6">
            <div className="text-xs text-stone-500">کلمه رمز این دست ({categoryName}):</div>
            <div className="text-2xl font-black text-[#115738] dark:text-[#D4AF37] mt-1">
              {secretWord}
            </div>
          </div>

          {/* Full Role Breakdown */}
          <div className="text-right mb-6">
            <h3 className="text-sm font-bold mb-3">فهرست کامل نقش‌های بازیکنان در این دست:</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {assignments.map((a) => (
                <div
                  key={a.playerId}
                  className="p-3 rounded-xl bg-white dark:bg-[#22222C] border border-stone-200 dark:border-stone-800 flex items-center justify-between text-xs font-bold"
                >
                  <span>{a.playerName}</span>
                  <span
                    className={
                      a.role.team === 'spy'
                        ? 'text-red-600 dark:text-red-400'
                        : a.role.team === 'independent'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }
                  >
                    {a.role.name}
                    {a.role.id === 'citizen_tabar' ? ` (کلمه: ${a.displayWord})` : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleStartNewRound}
              className="flex-1 min-h-[54px] rounded-2xl bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
              <span>شروع دست بعدی (کلمه جدید)</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="min-h-[54px] px-6 rounded-2xl bg-stone-200 dark:bg-stone-800 font-bold text-sm cursor-pointer"
            >
              تنظیمات اولیه جاسوس
            </button>
          </div>
        </div>
      )}

      {/* Players Edit Modal */}
      {showPlayersModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl">
            <PlayersManager
              players={players}
              onChangePlayers={onChangePlayers}
              onCloseModal={() => setShowPlayersModal(false)}
              isModal
            />
          </div>
        </div>
      )}

      {/* Exit Guard Confirmation Modal */}
      {showExitConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-3xl bg-[#F6F4EC] dark:bg-[#16161D] border-2 border-[#115738] dark:border-[#D4AF37] p-6 text-center">
            <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
            <h3 className="text-lg font-bold mb-2">خروج از بازی فعال؟</h3>
            <p className="text-xs text-stone-600 dark:text-stone-400 mb-5">
              یک دست بازی جاسوس در حال اجراست. آیا مطمئن هستید که می‌خواهید به منوی اصلی بازگردید؟
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowExitConfirm(false);
                  onExitToHub();
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-red-600 text-white font-bold text-xs cursor-pointer"
              >
                بله، خروج
              </button>
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="flex-1 min-h-[44px] rounded-xl bg-stone-200 dark:bg-stone-800 font-bold text-xs cursor-pointer"
              >
                ادامه بازی
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
