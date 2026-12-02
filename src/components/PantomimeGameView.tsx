import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Plus,
  Minus,
  Check,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  Swords,
  ChevronDown,
  Play,
  Power,
  Gavel,
  FastForward,
  Rewind,
  HelpCircle,
  Clock,
  Smile,
  Timer,
  Infinity as InfinityIcon,
  X,
  Settings,
  BookOpen,
} from 'lucide-react';
import {
  AppSettings,
  PantomimeModeId,
  PantomimeTeam,
  Player,
  WordCategory,
} from '../types';
import {
  BOOM_5_SECOND_CHALLENGES,
  PANTOMIME_GOLDEN_WORDS,
  PANTOMIME_SOUND_WORDS,
} from '../data/wordsDatabase';
import {
  countWordsInPhrase,
  pickNonRepeatingWord,
} from '../utils/gameLogic';
import { SoundEngine } from '../utils/soundEngine';

interface PantomimeCountdownTimerProps {
  initialSeconds: number;
  resetKey: number;
  extraSecondsAdded: number;
  isRunning: boolean;
  isFreeMode: boolean;
  onToggleRun: () => void;
  onTimeExpired: () => void;
}

const PantomimeCountdownTimer: React.FC<PantomimeCountdownTimerProps> = React.memo(
  ({
    initialSeconds,
    resetKey,
    extraSecondsAdded,
    isRunning,
    isFreeMode,
    onToggleRun,
    onTimeExpired,
  }) => {
    const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
    const prevExtraRef = useRef(extraSecondsAdded);
    const expiredFiredRef = useRef(false);
    const onTimeExpiredRef = useRef(onTimeExpired);

    useEffect(() => {
      onTimeExpiredRef.current = onTimeExpired;
    }, [onTimeExpired]);

    useEffect(() => {
      setSecondsLeft(initialSeconds);
      prevExtraRef.current = extraSecondsAdded;
      expiredFiredRef.current = false;
    }, [initialSeconds, resetKey]);

    useEffect(() => {
      const delta = extraSecondsAdded - prevExtraRef.current;
      if (delta > 0) {
        setSecondsLeft((prev) => prev + delta);
        prevExtraRef.current = extraSecondsAdded;
      }
    }, [extraSecondsAdded]);

    useEffect(() => {
      if (!isRunning || isFreeMode) return;
      const interval = window.setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            window.clearInterval(interval);
            return 0;
          }
          if (prev <= 11) {
            SoundEngine.playWarningBeep(prev <= 6 ? 2 : 1);
          }
          return prev - 1;
        });
      }, 1000);
      return () => window.clearInterval(interval);
    }, [isRunning, isFreeMode]);

    useEffect(() => {
      if (isRunning && !isFreeMode && secondsLeft === 0 && !expiredFiredRef.current) {
        expiredFiredRef.current = true;
        SoundEngine.playAlarmExplosion();
        onTimeExpiredRef.current();
      }
    }, [secondsLeft, isRunning, isFreeMode]);

    return (
      <div
        onClick={() => {
          if (!isFreeMode) {
            SoundEngine.playClick();
            onToggleRun();
          }
        }}
        title="برای توقف یا ادامه تایمر ضربه بزنید"
        className={`flex items-center gap-2.5 px-5 py-2 rounded-full cursor-pointer transition-colors ${
          secondsLeft <= 10 && !isFreeMode
            ? 'bg-red-600 shadow-md'
            : 'bg-black/20 hover:bg-black/30'
        }`}
      >
        <span className="text-2xl sm:text-3xl font-black tracking-wider tabular-nums">
          {isFreeMode ? 'بدون زمان' : formatTimerMMSS(secondsLeft)}
        </span>
        <Clock className="w-6 h-6 text-white" />
      </div>
    );
  }
);

interface PantomimeGameViewProps {
  players: Player[];
  categories: WordCategory[];
  usedWordsHistory: string[];
  onUpdateUsedHistory: (history: string[]) => void;
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onOpenWordsSettings: () => void;
  onOpenTutorial?: () => void;
  onExitToHub: () => void;
}

type PantomimePhase =
  | 'setup'
  | 'help_guide'
  | 'scoreboard'
  | 'topic_select'
  | 'acting'
  | 'finished';

const toPersianDigits = (val: number | string): string => {
  return String(val).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
};

const formatTimerMMSS = (totalSecs: number): string => {
  const safe = Math.max(0, totalSecs);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return toPersianDigits(`${mm}:${ss}`);
};

const formatManualTimeLabel = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) {
    return `${toPersianDigits(secs)} ثانیه`;
  }
  if (secs === 0) {
    return `${toPersianDigits(mins)} دقیقه`;
  }
  return `${toPersianDigits(mins)} دقیقه و ${toPersianDigits(secs)} ثانیه`;
};

const CONTEST_MODES: {
  id: PantomimeModeId;
  title: string;
  badgeNew?: boolean;
  description: string;
  renderIcon: () => React.ReactNode;
}[] = [
  {
    id: 'classic',
    title: 'عادی',
    description:
      'تیم‌ها در چند دور مختلف با هم رقابت می‌کنند که در هر دور تنها یک کلمه به عنوان سوال مطرح خواهد شد که اجراکننده باید به آن اشاره کند.',
    renderIcon: () => <Smile className="w-6 h-6 text-stone-800" />,
  },
  {
    id: 'speed',
    title: 'سرعتی',
    description:
      'مشابه مسابقه عادی است، با این تفاوت که در هر دور ۸ سوال مطرح می‌شود که اجراکننده باید در مدت زمانی مشخص و در همان دور، به همه‌ی آن‌ها اشاره کند.',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-stone-800" strokeWidth="2">
        <circle cx="15" cy="4" r="2" fill="#444" />
        <path d="M10 9l3-1 3 3 3-1" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8 14l4-3 2 3-3 5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M5 19l4-2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'sound',
    title: 'صدابازی',
    description:
      'یک نوع مسابقه سرعتی است که در آن شما ۱ دقیقه زمان دارید تا با درآوردن صدای ۵ کلمه نمایش داده شده در هر دور، امتیاز آن دور را از آن خود کنید.',
    renderIcon: () => <Volume2 className="w-6 h-6 text-stone-800" />,
  },
  {
    id: 'battle',
    title: 'جنگی',
    badgeNew: true,
    description:
      'چند تیم به صورت همزمان برای مسابقه حاضر می‌شوند. تیمی که در پایان زمان مقرر مسابقه نوبتش باشد و به سوال پاسخ نداده باشد، بازنده خواهد بود. این روال تا حذف همه تیم‌ها و باقی ماندن یک تیم به عنوان برنده ادامه خواهد داشت.',
    renderIcon: () => <Swords className="w-6 h-6 text-stone-800" />,
  },
  {
    id: 'boom5',
    title: '۵ ثانیه‌ای',
    badgeNew: true,
    description:
      'از هر شخص حاضر در مسابقه، سوالی ۳ بخشی پرسیده خواهد شد که باید در ۵ ثانیه به آن‌ها پاسخ دهد تا امتیاز دریافت کند.',
    renderIcon: () => <Timer className="w-6 h-6 text-rose-600" />,
  },
  {
    id: 'free',
    title: 'بدون زمان (دوستانه)',
    description:
      'اجرای آزاد و بدون محدودیت ثانیه‌شمار؛ مناسب برای دورهمی‌های خانوادگی و اجرای نمایشی ضرب‌المثل‌ها بدون استرس تایمر.',
    renderIcon: () => <InfinityIcon className="w-6 h-6 text-emerald-700" />,
  },
];

// Reusable 3D Glossy Circular Action Button matching the reference screenshots
const GlossyCircleButton: React.FC<{
  onClick: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'orange' | 'green' | 'red';
  label?: string;
  ariaLabel: string;
  children?: React.ReactNode;
}> = ({
  onClick,
  disabled = false,
  size = 'lg',
  variant = 'orange',
  label,
  ariaLabel,
  children,
}) => {
  const sizeClasses =
    size === 'sm'
      ? 'w-11 h-11 border-[3px]'
      : size === 'md'
      ? 'w-14 h-14 border-[3.5px]'
      : size === 'lg'
      ? 'w-16 h-16 sm:w-20 sm:h-20 border-[4px]'
      : 'w-20 h-20 sm:w-24 sm:h-24 border-[5px]';

  const gradientClasses =
    variant === 'green'
      ? 'bg-gradient-to-b from-[#B2FF59] via-[#64DD17] to-[#2E7D32]'
      : variant === 'red'
      ? 'bg-gradient-to-b from-[#FF8A80] via-[#FF5252] to-[#C62828]'
      : 'bg-gradient-to-b from-[#FFD54F] via-[#FF7043] to-[#D81B60]';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`relative rounded-full border-white shadow-[0_6px_16px_rgba(0,0,0,0.28)] flex flex-col items-center justify-center text-white font-black transition-transform active:scale-95 disabled:opacity-40 cursor-pointer select-none ${sizeClasses} ${gradientClasses}`}
    >
      {/* Top Glossy Shine Arc */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 right-2.5 w-3.5 h-1.5 rounded-full bg-white/70 -rotate-25"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 left-3 right-3 h-1/3 rounded-t-full bg-gradient-to-b from-white/40 to-transparent"
      />
      {children}
      {label && (
        <span className="text-base sm:text-lg font-black drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]">
          {label}
        </span>
      )}
    </button>
  );
};

// Reusable Glossy Pink 3D Header Pill overlapping the top of white cards
const GlossyPinkHeaderPill: React.FC<{ title: string }> = ({ title }) => (
  <div className="relative mx-auto -mt-11 mb-4 w-[82%] max-w-xs h-14 rounded-full bg-gradient-to-b from-[#FF6B9E] via-[#F24683] to-[#D92B6B] shadow-[0_8px_18px_rgba(217,43,107,0.35)] border-2 border-white/60 flex items-center justify-center px-6 select-none">
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-1.5 right-4 w-4 h-1.5 rounded-full bg-white/75 -rotate-12"
    />
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-1.5 left-4 w-2.5 h-1 rounded-full bg-white/60 -rotate-12"
    />
    <h2 className="text-lg sm:text-xl font-black text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)] whitespace-nowrap">
      {title}
    </h2>
  </div>
);

export const PantomimeGameView: React.FC<PantomimeGameViewProps> = ({
  categories,
  usedWordsHistory,
  onUpdateUsedHistory,
  settings,
  onUpdateSettings,
  onOpenWordsSettings,
  onOpenTutorial,
  onExitToHub,
}) => {
  const [phase, setPhase] = useState<PantomimePhase>('setup');
  const [helpPage, setHelpPage] = useState<1 | 2 | 3>(1);
  const [showModeDropdown, setShowModeDropdown] = useState(false);
  const [showJudgeGavelModal, setShowJudgeGavelModal] = useState(false);
  const [showFoulModalInActing, setShowFoulModalInActing] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Team Count (2 to 6) and 6 slots of names
  const [teamCount, setTeamCount] = useState<number>(2);
  const [teamSlots, setTeamSlots] = useState<string[]>([
    'تیم اول',
    'تیم دوم',
    'تیم ۳',
    'تیم ۴',
    'تیم ۵',
    'تیم ۶',
  ]);

  // Active Match Teams
  const [teams, setTeams] = useState<PantomimeTeam[]>([
    { id: 't1', name: 'تیم اول', score: 0, emblemId: 0, memberNames: [], status: 'pending', foulsCount: 0 },
    { id: 't2', name: 'تیم دوم', score: 0, emblemId: 1, memberNames: [], status: 'pending', foulsCount: 0 },
  ]);

  const [currentRound, setCurrentRound] = useState(1);
  const [activeTeamIndex, setActiveTeamIndex] = useState(0);

  // Time settings: 'auto' (proportional to word difficulty) or 'manual' (45s to 300s)
  const timeMode = settings.pantomimeTimeMode || 'auto';
  const manualSeconds = settings.pantomimeManualSeconds || 120;
  const totalRounds = Math.min(30, Math.max(3, settings.pantomimeRounds || 3));

  // Acting stage states
  const [turnQueueWords, setTurnQueueWords] = useState<string[]>([]);
  const [turnWordIndex, setTurnWordIndex] = useState(0);
  const [currentCategoryName, setCurrentCategoryName] = useState('');
  const [basePoints, setBasePoints] = useState(4);
  const [isGoldenWordTurn, setIsGoldenWordTurn] = useState(false);
  const [turnDurationSeconds, setTurnDurationSeconds] = useState(105);
  const [timerResetKey, setTimerResetKey] = useState(0);
  const [extraSecondsAdded, setExtraSecondsAdded] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [hasSwappedWord, setHasSwappedWord] = useState(false);
  const [turnBannerMessage, setTurnBannerMessage] = useState<string | null>(null);

  const pantoCategories = categories.filter((c) => c.gameType === 'pantomime' && c.enabled);
  const activeTeam = teams[activeTeamIndex] || teams[0];
  const currentModeObj =
    CONTEST_MODES.find((m) => m.id === settings.pantomimeMode) || CONTEST_MODES[0];
  const currentWord = turnQueueWords[turnWordIndex] || '';

  const handleToggleTimerRunning = useCallback(() => {
    setTimerRunning((r) => !r);
  }, []);

  const handleChangeTeamCount = (delta: number) => {
    SoundEngine.playClick();
    setTeamCount((prev) => Math.min(6, Math.max(2, prev + delta)));
  };

  const handleChangeRounds = (delta: number) => {
    SoundEngine.playClick();
    const next = Math.min(30, Math.max(3, totalRounds + delta));
    onUpdateSettings({ pantomimeRounds: next });
  };

  const handleChangeManualSeconds = (delta: number) => {
    SoundEngine.playClick();
    const next = Math.min(300, Math.max(45, manualSeconds + delta));
    onUpdateSettings({
      pantomimeManualSeconds: next,
      pantomimeTurnMinutes: Math.max(1, Math.round(next / 60)),
    });
  };

  // Start Match from Setup Card -> Scoreboard
  const handleStartContestFromSetup = () => {
    SoundEngine.playSuccess();
    const builtTeams: PantomimeTeam[] = Array.from({ length: teamCount }).map((_, idx) => ({
      id: `t_${idx + 1}`,
      name: teamSlots[idx]?.trim() || `تیم ${toPersianDigits(idx + 1)}`,
      score: 0,
      emblemId: idx,
      memberNames: [],
      status: 'pending',
      foulsCount: 0,
    }));
    setTeams(builtTeams);
    setCurrentRound(1);
    setActiveTeamIndex(0);
    setTurnBannerMessage(null);
    setPhase('scoreboard');
  };

  // Helper to pick 1 or N words
  const buildWordBatch = (
    catId: string,
    difficulty: 'easy' | 'medium' | 'hard' | 'golden',
    count: number
  ): { words: string[]; categoryLabel: string } => {
    if (difficulty === 'golden') {
      const idx = Math.floor(Math.random() * PANTOMIME_GOLDEN_WORDS.length);
      return {
        words: [PANTOMIME_GOLDEN_WORDS[idx]],
        categoryLabel: 'کلمه طلایی (۳۰ امتیازی)',
      };
    }

    if (settings.pantomimeMode === 'boom5') {
      const idx = Math.floor(Math.random() * BOOM_5_SECOND_CHALLENGES.length);
      return {
        words: [BOOM_5_SECOND_CHALLENGES[idx]],
        categoryLabel: 'مسابقه ۵ ثانیه‌ای',
      };
    }

    if (settings.pantomimeMode === 'sound') {
      const shuffled = [...PANTOMIME_SOUND_WORDS].sort(() => Math.random() - 0.5);
      return {
        words: shuffled.slice(0, 5),
        categoryLabel: 'صدابازی (۵ کلمه در ۱ دقیقه)',
      };
    }

    const targetCats =
      catId === 'all'
        ? pantoCategories
        : pantoCategories.filter((c) => c.id === catId);

    const diffFilteredCats: WordCategory[] = (targetCats.length > 0 ? targetCats : pantoCategories).map((c) => {
      const matching = c.words.filter(
        (w) => w.selected && (!w.difficulty || w.difficulty === difficulty)
      );
      return {
        ...c,
        words: matching.length > 0 ? matching : c.words.filter((w) => w.selected),
      };
    });

    const wordsList: string[] = [];
    let runningHistory = [...usedWordsHistory];
    let catLabel = diffFilteredCats[0]?.name || 'عمومی';

    for (let i = 0; i < count; i++) {
      const picked = pickNonRepeatingWord(diffFilteredCats, runningHistory);
      wordsList.push(picked.word);
      catLabel = picked.categoryName;
      runningHistory = picked.updatedHistory;
    }

    onUpdateUsedHistory(runningHistory);
    return { words: wordsList, categoryLabel: catLabel };
  };

  // Compute Auto duration proportional to difficulty & mode
  const computeTurnDuration = (
    points: number,
    isGolden: boolean
  ): number => {
    if (settings.pantomimeMode === 'boom5') return 5;
    if (settings.pantomimeMode === 'sound') return 60;
    if (timeMode === 'manual') return manualSeconds;

    // Auto mode: proportional to word difficulty
    if (isGolden) return 150;
    if (settings.pantomimeMode === 'speed') return 120; // 2 minutes for 8 words
    if (points <= 2) return 75;
    if (points <= 3) return 90;
    if (points <= 4) return 105; // 01:45 as seen in 01:42 screenshot!
    if (points <= 5) return 120;
    return 150;
  };

  // Start a turn after selecting category & score circle (or directly for speed/sound/boom5/battle)
  const handleSelectTopicAndPoints = (
    catId: string,
    points: number,
    difficulty: 'easy' | 'medium' | 'hard' | 'golden'
  ) => {
    SoundEngine.playSuccess();
    const isGolden = difficulty === 'golden';
    const wordBatchSize =
      settings.pantomimeMode === 'speed'
        ? 8
        : settings.pantomimeMode === 'sound'
        ? 5
        : 1;

    const batch = buildWordBatch(catId, difficulty, wordBatchSize);
    const dur = computeTurnDuration(points, isGolden);

    setTurnQueueWords(batch.words);
    setTurnWordIndex(0);
    setCurrentCategoryName(batch.categoryLabel);
    setBasePoints(points);
    setIsGoldenWordTurn(isGolden);
    setTurnDurationSeconds(dur);
    setExtraSecondsAdded(0);
    setTimerResetKey((k) => k + 1);
    setHasSwappedWord(false);
    setShowFoulModalInActing(false);
    setPhase('acting');
    setTimerRunning(settings.pantomimeMode !== 'free');
  };

  // When Play button on Scoreboard is pressed
  const handlePressPlayFromScoreboard = () => {
    SoundEngine.playClick();
    setTurnBannerMessage(null);
    if (settings.pantomimeMode === 'boom5') {
      handleSelectTopicAndPoints('all', 2, 'medium');
    } else if (settings.pantomimeMode === 'sound') {
      handleSelectTopicAndPoints('all', 5, 'medium');
    } else if (settings.pantomimeMode === 'speed') {
      handleSelectTopicAndPoints('all', 8, 'medium');
    } else {
      setPhase('topic_select');
    }
  };

  // Find next non-eliminated team or advance round
  const advanceToNextTeamOrRound = (updatedTeams: PantomimeTeam[], feedbackMsg: string) => {
    setTurnBannerMessage(feedbackMsg);

    const activeSurvivors = updatedTeams.filter((t) => t.status !== 'eliminated');
    // If Battle mode and only 1 team survives -> winner!
    if (activeSurvivors.length <= 1 && updatedTeams.length > 1) {
      SoundEngine.playAlarmExplosion();
      setTeams(updatedTeams);
      setPhase('finished');
      return;
    }

    // Look for next team in this round that hasn't played and isn't eliminated
    let nextIdx = -1;
    for (let i = activeTeamIndex + 1; i < updatedTeams.length; i++) {
      if (updatedTeams[i].status !== 'eliminated' && updatedTeams[i].status !== 'played') {
        nextIdx = i;
        break;
      }
    }

    if (nextIdx !== -1) {
      setTeams(updatedTeams);
      setActiveTeamIndex(nextIdx);
      setPhase('scoreboard');
      return;
    }

    // All non-eliminated teams have played this round -> advance round!
    if (currentRound < totalRounds) {
      const resetForNextRound = updatedTeams.map((t) =>
        t.status === 'eliminated' ? t : { ...t, status: 'pending' as const }
      );
      const firstAvailableIdx = resetForNextRound.findIndex((t) => t.status !== 'eliminated');
      setTeams(resetForNextRound);
      setCurrentRound((r) => r + 1);
      setActiveTeamIndex(firstAvailableIdx >= 0 ? firstAvailableIdx : 0);
      setPhase('scoreboard');
    } else {
      SoundEngine.playAlarmExplosion();
      setTeams(updatedTeams);
      setPhase('finished');
    }
  };

  // Handle "درست" (Correct) button on Royal Blue Acting Screen
  const handleCorrectAction = () => {
    SoundEngine.playSuccess();

    // Multi-word modes: Speed (8 words) or Sound (5 words)
    if (
      (settings.pantomimeMode === 'speed' || settings.pantomimeMode === 'sound') &&
      turnWordIndex + 1 < turnQueueWords.length
    ) {
      const nextWordIdx = turnWordIndex + 1;
      setTurnWordIndex(nextWordIdx);
      setTeams((prev) =>
        prev.map((t, idx) => (idx === activeTeamIndex ? { ...t, score: t.score + 1 } : t))
      );
      return;
    }

    // Battle mode: passing turn to next surviving team while timer keeps running!
    if (settings.pantomimeMode === 'battle') {
      const nextBatch = buildWordBatch('all', 'medium', 1);
      setTurnQueueWords(nextBatch.words);
      setTurnWordIndex(0);
      setTeams((prev) =>
        prev.map((t, idx) => (idx === activeTeamIndex ? { ...t, score: t.score + 2 } : t))
      );

      // Move hot-seat to next non-eliminated team immediately
      let nextBattleTeam = (activeTeamIndex + 1) % teams.length;
      for (let step = 0; step < teams.length; step++) {
        const candidate = (activeTeamIndex + 1 + step) % teams.length;
        if (teams[candidate].status !== 'eliminated') {
          nextBattleTeam = candidate;
          break;
        }
      }
      setActiveTeamIndex(nextBattleTeam);
      return;
    }

    // Standard completion of turn
    setTimerRunning(false);
    const pointsEarned =
      settings.pantomimeMode === 'speed' || settings.pantomimeMode === 'sound'
        ? 1
        : basePoints;

    const updated = teams.map((t, idx) =>
      idx === activeTeamIndex
        ? { ...t, score: t.score + pointsEarned, status: 'played' as const }
        : t
    );

    advanceToNextTeamOrRound(
      updated,
      `آفرین! «${activeTeam.name}» پاسخ درست داد و امتیاز این نوبت را کسب کرد.`
    );
  };

  // Handle "خطا" (Foul) button on Royal Blue Acting Screen
  const handleRecordFoulInActing = (deductPoint: boolean) => {
    SoundEngine.playPenalty();
    setShowFoulModalInActing(false);
    setTeams((prev) =>
      prev.map((t, idx) =>
        idx === activeTeamIndex
          ? {
              ...t,
              score: deductPoint ? Math.max(0, t.score - 1) : t.score,
              foulsCount: (t.foulsCount || 0) + 1,
            }
          : t
      )
    );
  };

  // Handle "غلط" (Wrong) button or Timer Expiry
  const handleWrongOrEliminate = (fromTimerExpiry = false) => {
    SoundEngine.playPenalty();
    setTimerRunning(false);

    // If Golden Word (30 points) or Battle Mode -> Team is ELIMINATED (`حذف شده`)!
    if (isGoldenWordTurn || settings.pantomimeMode === 'battle') {
      const updated = teams.map((t, idx) =>
        idx === activeTeamIndex ? { ...t, status: 'eliminated' as const } : t
      );
      const reasonText = isGoldenWordTurn
        ? `پاسخ غلط به کلمه طلایی ۳۰ امتیازی! «${activeTeam.name}» از ادامه مسابقه حذف شد.`
        : `پایان زمان در مسابقه جنگی! «${activeTeam.name}» از دور رقابت حذف شد.`;
      advanceToNextTeamOrRound(updated, reasonText);
      return;
    }

    // In Speed or Sound mode, pressing "غلط" skips to the next word among the 8 or 5 words
    if (
      !fromTimerExpiry &&
      (settings.pantomimeMode === 'speed' || settings.pantomimeMode === 'sound') &&
      turnWordIndex + 1 < turnQueueWords.length
    ) {
      setTurnWordIndex((i) => i + 1);
      return;
    }

    const updated = teams.map((t, idx) =>
      idx === activeTeamIndex ? { ...t, status: 'played' as const } : t
    );
    advanceToNextTeamOrRound(
      updated,
      fromTimerExpiry
        ? `زمان اجرای «${activeTeam.name}» به پایان رسید.`
        : `«${activeTeam.name}» به کلمه «${currentWord}» پاسخ غلط داد.`
    );
  };

  const handleTimeExpired = () => {
    handleWrongOrEliminate(true);
  };

  const handleSwapCurrentWord = () => {
    if (hasSwappedWord || isGoldenWordTurn) return;
    SoundEngine.playClick();
    const batch = buildWordBatch('all', 'medium', 1);
    setTurnQueueWords(batch.words);
    setTurnWordIndex(0);
    setHasSwappedWord(true);
  };

  const wordCount = countWordsInPhrase(currentWord);

  // =========================================================================
  // RENDER 1: ACTIVE PERFORMANCE SCREEN (ROYAL BLUE STAGE - Screenshot 05ec2fdd)
  // =========================================================================
  if (phase === 'acting') {
    const isMultiWordMode =
      settings.pantomimeMode === 'speed' || settings.pantomimeMode === 'sound';

    return (
      <div className="relative min-h-[calc(100dvh-120px)] w-full bg-[#2B56A8] text-white flex flex-col justify-between items-center py-6 px-4 overflow-x-clip touch-pan-y select-none">
        {/* Concentric Target Circles Backdrop (Exact match to Screenshot 05ec2fdd.jpg) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <div className="w-[540px] h-[540px] rounded-full bg-white/[0.03]" />
          <div className="absolute w-[390px] h-[390px] rounded-full bg-white/[0.04]" />
          <div className="absolute w-[250px] h-[250px] rounded-full bg-white/[0.05]" />
          <div className="absolute w-[125px] h-[125px] rounded-full bg-white/[0.06]" />
        </div>

        {/* Top Zone: Isolated Timer & Active Team Indicator */}
        <div className="relative z-10 w-full max-w-md flex flex-col items-center">
          <PantomimeCountdownTimer
            initialSeconds={turnDurationSeconds}
            resetKey={timerResetKey}
            extraSecondsAdded={extraSecondsAdded}
            isRunning={timerRunning}
            isFreeMode={settings.pantomimeMode === 'free'}
            onToggleRun={handleToggleTimerRunning}
            onTimeExpired={() => {
              setTimerRunning(false);
              handleTimeExpired();
            }}
          />

          <div className="mt-2 flex items-center gap-2 text-xs sm:text-sm font-bold text-sky-200">
            <span>نوبت: {activeTeam.name}</span>
            <span>·</span>
            <span>{currentCategoryName}</span>
            <span>·</span>
            <span>{toPersianDigits(basePoints)} امتیازی</span>
          </div>

          {/* Quick +30s extra time, word swap & sound mute/unmute strip */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {settings.pantomimeMode !== 'free' && (
              <button
                type="button"
                onClick={() => {
                  SoundEngine.playClick();
                  setExtraSecondsAdded((s) => s + 30);
                }}
                className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold transition cursor-pointer"
              >
                +۳۰ ثانیه وقت اضافه
              </button>
            )}
            {!isMultiWordMode && !isGoldenWordTurn && (
              <button
                type="button"
                disabled={hasSwappedWord}
                onClick={handleSwapCurrentWord}
                className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-40 text-xs font-bold flex items-center gap-1 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{hasSwappedWord ? 'تعویض شد' : 'تعویض کلمه'}</span>
              </button>
            )}
            <button
              type="button"
              data-testid="pantomime-acting-sound-toggle-btn"
              onClick={() => {
                const nextSound = !settings.soundEnabled;
                SoundEngine.soundEnabled = nextSound;
                if (nextSound) SoundEngine.playClick();
                onUpdateSettings({ soundEnabled: nextSound });
              }}
              className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold flex items-center gap-1 transition cursor-pointer"
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span>{settings.soundEnabled ? 'صدا: روشن' : 'صدا: خاموش'}</span>
            </button>
          </div>
        </div>

        {/* Center Zone: Phrase + White Progress / Word-Count Pill */}
        <div className="relative z-10 my-auto px-4 text-center max-w-xl flex flex-col items-center">
          {isGoldenWordTurn && (
            <div className="mb-3 px-4 py-1 rounded-full bg-amber-400 text-stone-900 text-xs font-black shadow">
              کلمه طلایی ۳۰ امتیازی (پاسخ غلط = حذف از مسابقه!)
            </div>
          )}

          <div className="text-3xl sm:text-5xl font-black text-white leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.3)] mb-6">
            {currentWord}
          </div>

          {/* White Pill under the word (`۱ از ۸` in Speed mode, `۱ از ۵` in Sound mode, or Word Count) */}
          <div className="min-w-[130px] px-6 py-2 rounded-2xl bg-white text-stone-800 font-black text-base sm:text-lg shadow-lg">
            {isMultiWordMode
              ? `${toPersianDigits(turnWordIndex + 1)} از ${toPersianDigits(turnQueueWords.length)}`
              : `${toPersianDigits(wordCount)} کلمه‌ای`}
          </div>
        </div>

        {/* Bottom Zone: 3 Glossy Circular Action Buttons (`درست`, `خطا`, `غلط`) */}
        <div className="relative z-10 w-full max-w-md flex items-center justify-around px-2 pb-4">
          {/* Right in RTL: درست (Green) */}
          <GlossyCircleButton
            variant="green"
            size="xl"
            label="درست"
            ariaLabel="پاسخ درست"
            onClick={handleCorrectAction}
          />

          {/* Center: خطا (Orange) */}
          <GlossyCircleButton
            variant="orange"
            size="lg"
            label="خطا"
            ariaLabel="ثبت خطا"
            onClick={() => {
              SoundEngine.playClick();
              setShowFoulModalInActing(true);
            }}
          />

          {/* Left in RTL: غلط (Red) */}
          <GlossyCircleButton
            variant="red"
            size="xl"
            label="غلط"
            ariaLabel="پاسخ غلط"
            onClick={() => handleWrongOrEliminate(false)}
          />
        </div>

        {/* Foul Popup Modal inside Acting Stage */}
        {showFoulModalInActing && (
          <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
            <div className="w-full max-w-sm rounded-[32px] bg-white text-stone-800 p-6 shadow-2xl text-center">
              <h3 className="text-xl font-black text-rose-600 mb-2">
                ثبت خطای اجراکننده ({activeTeam.name})
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed mb-5">
                حرف زدن، لب زدن، اشاره مستقیم به اشیای داخل اتاق یا تولید صدای غیرمجاز خطا محسوب می‌شود.
              </p>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleRecordFoulInActing(true)}
                  className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-sm cursor-pointer"
                >
                  ثبت خطا و کسر ۱ امتیاز از {activeTeam.name}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowFoulModalInActing(false);
                    handleWrongOrEliminate(false);
                  }}
                  className="w-full py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-sm cursor-pointer"
                >
                  سوختن کامل این نوبت (پاسخ غلط)
                </button>
                <button
                  type="button"
                  onClick={() => setShowFoulModalInActing(false)}
                  className="w-full py-2.5 rounded-2xl bg-stone-200 text-stone-700 font-bold text-xs cursor-pointer"
                >
                  انصراف و ادامه اجرا
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // RENDER 2: SKY-BLUE & GLOSSY PINK-PILL CONTAINER (Setup, Help, Scoreboard, Topic Select)
  // =========================================================================
  return (
    <div className="min-h-[calc(100dvh-120px)] w-full bg-gradient-to-b from-[#7CE8FF] via-[#5AC8FA] to-[#3B82F6] py-3 px-3 sm:px-6 pb-20 flex flex-col items-center justify-between select-none">
      {/* Top Utility Bar (Word Bank & Full Encyclopedia links) */}
      <div className="w-full max-w-md flex items-center justify-between gap-2 mb-4">
        <button
          type="button"
          onClick={() => {
            SoundEngine.playClick();
            if (phase !== 'setup' && phase !== 'finished') {
              setShowExitConfirm(true);
            } else {
              onExitToHub();
            }
          }}
          className="px-3.5 py-1.5 rounded-2xl bg-white/90 hover:bg-white text-stone-800 text-xs font-black shadow flex items-center gap-1.5 cursor-pointer"
        >
          <span>لابی بازی‌ها</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="pantomime-sound-toggle-btn"
            onClick={() => {
              const nextSound = !settings.soundEnabled;
              SoundEngine.soundEnabled = nextSound;
              if (nextSound) SoundEngine.playClick();
              onUpdateSettings({ soundEnabled: nextSound });
            }}
            aria-label={settings.soundEnabled ? 'بستن صدا' : 'باز کردن صدا'}
            title={settings.soundEnabled ? 'بستن صدا' : 'باز کردن صدا'}
            className={`px-3 py-1.5 rounded-2xl text-xs font-black shadow flex items-center gap-1 cursor-pointer transition ${
              settings.soundEnabled
                ? 'bg-white/90 hover:bg-white text-stone-800'
                : 'bg-stone-200/90 text-stone-500'
            }`}
          >
            {settings.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-stone-500" />
            )}
            <span>{settings.soundEnabled ? 'صدا' : 'بی‌صدا'}</span>
          </button>

          {onOpenTutorial && (
            <button
              type="button"
              onClick={() => {
                SoundEngine.playClick();
                onOpenTutorial();
              }}
              className="px-3 py-1.5 rounded-2xl bg-white/90 hover:bg-white text-stone-800 text-xs font-black shadow flex items-center gap-1 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-pink-600" />
              <span>دانشنامه</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenWordsSettings}
            className="px-3 py-1.5 rounded-2xl bg-white/90 hover:bg-white text-stone-800 text-xs font-black shadow flex items-center gap-1 cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-sky-600" />
            <span>بانک کلمات</span>
          </button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* SCREEN A: DEFINE NEW CONTEST (`تعریف مسابقه جدید` - Screenshot de3784bb) */}
      {/* =================================================================== */}
      {phase === 'setup' && (
        <>
          <div className="relative w-full max-w-md rounded-[36px] bg-white text-stone-800 px-4 pt-5 pb-5 shadow-[0_20px_50px_rgba(0,0,0,0.18)] border-4 border-white/90 mt-3">
            <GlossyPinkHeaderPill title="تعریف مسابقه جدید" />

            {/* 1. Contest Type (`نوع مسابقه:`) */}
            <div className="text-center mb-2.5">
              <div className="text-xs sm:text-sm font-black text-stone-600 mb-1">نوع مسابقه:</div>
              <button
                type="button"
                onClick={() => {
                  SoundEngine.playClick();
                  setShowModeDropdown(true);
                }}
                className="w-full h-11 px-4 rounded-full bg-[#F1F3F6] hover:bg-[#E7EBF0] text-stone-800 font-black text-sm sm:text-base flex items-center justify-between shadow-inner cursor-pointer transition"
              >
                <span className="w-6 flex items-center justify-center">
                  <ChevronDown className="w-5 h-5 text-[#7CB342] stroke-[3]" />
                </span>
                <span className="flex items-center gap-2">
                  <span>{currentModeObj.title}</span>
                </span>
                <span className="w-6 flex items-center justify-center">
                  {currentModeObj.renderIcon()}
                </span>
              </button>
            </div>

            {/* 2. Team Count (`تعداد تیم ها:`) */}
            <div className="text-center mb-2.5">
              <div className="text-xs sm:text-sm font-black text-stone-600 mb-1">
                {settings.pantomimeMode === 'boom5' ? 'تعداد بازیکنان:' : 'تعداد تیم ها:'}
              </div>
              <div className="relative h-11 rounded-full bg-[#F1F3F6] flex items-center justify-between px-1 shadow-inner">
                <GlossyCircleButton
                  size="sm"
                  ariaLabel="افزایش تعداد تیم"
                  disabled={teamCount >= 6}
                  onClick={() => handleChangeTeamCount(1)}
                >
                  <Plus className="w-5 h-5 stroke-[3]" />
                </GlossyCircleButton>

                <span className="text-lg sm:text-xl font-black text-stone-700 tabular-nums">
                  {toPersianDigits(teamCount)}
                </span>

                <GlossyCircleButton
                  size="sm"
                  ariaLabel="کاهش تعداد تیم"
                  disabled={teamCount <= 2}
                  onClick={() => handleChangeTeamCount(-1)}
                >
                  <Minus className="w-5 h-5 stroke-[3]" />
                </GlossyCircleButton>
              </div>
            </div>

            {/* 3. Team Names 2-Column Pill Grid (`نام تیم ها:`) */}
            <div className="text-center mb-2.5">
              <div className="text-xs sm:text-sm font-black text-stone-600 mb-1.5">
                {settings.pantomimeMode === 'boom5' ? 'نام بازیکنان:' : 'نام تیم ها:'}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[0, 1, 2, 3, 4, 5].map((slotIdx) => {
                  const isActiveSlot = slotIdx < teamCount;
                  return (
                    <input
                      key={slotIdx}
                      type="text"
                      disabled={!isActiveSlot}
                      value={teamSlots[slotIdx] || ''}
                      onChange={(e) => {
                        const next = [...teamSlots];
                        next[slotIdx] = e.target.value;
                        setTeamSlots(next);
                      }}
                      placeholder={`تیم ${toPersianDigits(slotIdx + 1)}`}
                      className={`h-9 px-3 rounded-full text-center text-xs sm:text-sm font-black transition focus:outline-none ${
                        isActiveSlot
                          ? 'bg-[#EAECEF] text-stone-800 focus:ring-2 focus:ring-pink-500 shadow-inner'
                          : 'bg-[#F5F6F8] text-stone-300 cursor-not-allowed'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* 4. Round Count (`تعداد دورها:` 3 to 30) */}
            <div className="text-center mb-2.5">
              <div className="text-xs sm:text-sm font-black text-stone-600 mb-1">تعداد دورها:</div>
              <div className="relative h-11 rounded-full bg-[#F1F3F6] flex items-center justify-between px-1 shadow-inner">
                <GlossyCircleButton
                  size="sm"
                  ariaLabel="افزایش تعداد دورها"
                  disabled={totalRounds >= 30}
                  onClick={() => handleChangeRounds(1)}
                >
                  <Plus className="w-5 h-5 stroke-[3]" />
                </GlossyCircleButton>

                <span className="text-lg sm:text-xl font-black text-stone-700 tabular-nums">
                  {toPersianDigits(totalRounds)}
                </span>

                <GlossyCircleButton
                  size="sm"
                  ariaLabel="کاهش تعداد دورها"
                  disabled={totalRounds <= 3}
                  onClick={() => handleChangeRounds(-1)}
                >
                  <Minus className="w-5 h-5 stroke-[3]" />
                </GlossyCircleButton>
              </div>
            </div>

            {/* 5. Contest Time (`زمان مسابقه:` Auto vs Manual 45s–5m) */}
            <div className="text-center">
              <div className="text-xs sm:text-sm font-black text-stone-600 mb-1">زمان مسابقه:</div>
              <div className="grid grid-cols-2 gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => {
                    SoundEngine.playClick();
                    onUpdateSettings({ pantomimeTimeMode: 'auto' });
                  }}
                  className={`h-9 rounded-full font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    timeMode === 'auto'
                      ? 'bg-[#7CB342] text-white shadow-md'
                      : 'bg-[#EAECEF] text-stone-500'
                  }`}
                >
                  {timeMode === 'auto' && <Check className="w-4 h-4 stroke-[3]" />}
                  <span>خودکار</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    SoundEngine.playClick();
                    onUpdateSettings({ pantomimeTimeMode: 'manual' });
                  }}
                  className={`h-9 rounded-full font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    timeMode === 'manual'
                      ? 'bg-[#7CB342] text-white shadow-md'
                      : 'bg-[#EAECEF] text-stone-500'
                  }`}
                >
                  {timeMode === 'manual' && <Check className="w-4 h-4 stroke-[3]" />}
                  <span>دستی</span>
                </button>
              </div>

              <div className="relative h-11 rounded-full bg-[#F1F3F6] flex items-center justify-between px-1 shadow-inner">
                <GlossyCircleButton
                  size="sm"
                  ariaLabel="افزایش زمان مسابقه"
                  disabled={timeMode === 'auto' || manualSeconds >= 300}
                  onClick={() => handleChangeManualSeconds(15)}
                >
                  <Plus className="w-5 h-5 stroke-[3]" />
                </GlossyCircleButton>

                <span
                  className={`text-xs sm:text-sm font-black ${
                    timeMode === 'auto' ? 'text-stone-400' : 'text-stone-800'
                  }`}
                >
                  {timeMode === 'auto'
                    ? 'نسبت به سختی کلمه'
                    : formatManualTimeLabel(manualSeconds)}
                </span>

                <GlossyCircleButton
                  size="sm"
                  ariaLabel="کاهش زمان مسابقه"
                  disabled={timeMode === 'auto' || manualSeconds <= 45}
                  onClick={() => handleChangeManualSeconds(-15)}
                >
                  <Minus className="w-5 h-5 stroke-[3]" />
                </GlossyCircleButton>
              </div>
            </div>
          </div>

          {/* Bottom 3 Glossy Navigation Buttons (<< , ? , >>) */}
          <div className="w-full max-w-md flex items-center justify-around mt-3">
            <GlossyCircleButton
              size="lg"
              ariaLabel="شروع مسابقه"
              onClick={handleStartContestFromSetup}
            >
              <FastForward className="w-8 h-8 fill-white" />
            </GlossyCircleButton>

            <GlossyCircleButton
              size="md"
              ariaLabel="راهنمای بازی"
              onClick={() => {
                SoundEngine.playClick();
                setHelpPage(1);
                setPhase('help_guide');
              }}
            >
              <HelpCircle className="w-7 h-7 stroke-[2.5]" />
            </GlossyCircleButton>

            <GlossyCircleButton
              size="md"
              ariaLabel="بازگشت به لابی"
              onClick={() => {
                SoundEngine.playClick();
                onExitToHub();
              }}
            >
              <Rewind className="w-7 h-7 fill-white" />
            </GlossyCircleButton>
          </div>
        </>
      )}

      {/* =================================================================== */}
      {/* MODAL: CONTEST TYPE DROPDOWN (`نوع مسابقه` - Screenshot f89b1dd7) */}
      {/* =================================================================== */}
      {showModeDropdown && (
        <div
          onClick={() => setShowModeDropdown(false)}
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[34px] bg-white p-5 shadow-2xl space-y-2.5 border-2 border-white"
          >
            <div className="text-center text-sm font-black text-stone-500 pb-1">
              انتخاب نوع مسابقه
            </div>
            {CONTEST_MODES.map((m) => {
              const isSelected = settings.pantomimeMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    SoundEngine.playClick();
                    onUpdateSettings({ pantomimeMode: m.id });
                    setShowModeDropdown(false);
                  }}
                  className={`w-full h-14 px-5 rounded-2xl flex items-center justify-between transition cursor-pointer ${
                    isSelected
                      ? 'bg-pink-50 border-2 border-pink-500 text-pink-700'
                      : 'bg-[#F6F8FA] hover:bg-[#ECEFF4] text-stone-800'
                  }`}
                >
                  <span className="text-base font-black flex items-center gap-2">
                    <span>{m.title}</span>
                    {m.badgeNew && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-500 text-white">
                        جدید
                      </span>
                    )}
                  </span>
                  <span>{m.renderIcon()}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCREEN B: 3-PAGE INTERACTIVE HELP GUIDE (`راهنما` - Screenshots 73a93fd8, d4f89c58, 9d0ea345) */}
      {/* =================================================================== */}
      {phase === 'help_guide' && (
        <div className="w-full max-w-md rounded-[38px] bg-white text-stone-800 p-6 shadow-2xl flex flex-col justify-between min-h-[560px]">
          <div>
            <h2 className="text-2xl font-black text-center text-stone-700 mb-5">
              راهنما (صفحه {toPersianDigits(helpPage)} از ۳)
            </h2>

            {helpPage === 1 && (
              <div className="space-y-4 text-right">
                <div className="text-center mb-3">
                  <div className="text-xs font-bold text-stone-500 mb-1">نوع مسابقه:</div>
                  <div className="h-10 px-4 rounded-full bg-[#F1F3F6] flex items-center justify-between text-sm font-black text-stone-600">
                    <ChevronDown className="w-4 h-4 text-[#7CB342]" />
                    <span>انتخاب کنید</span>
                    <span className="w-4" />
                  </div>
                </div>

                <div className="space-y-3.5 text-xs sm:text-sm leading-relaxed text-stone-600">
                  <p>
                    <strong className="text-stone-800">مسابقه عادی:</strong> تیم‌ها در چند دور مختلف با هم رقابت می‌کنند که در هر دور تنها یک کلمه به عنوان سوال مطرح خواهد شد که اجراکننده باید به آن اشاره کند.
                  </p>
                  <p>
                    <strong className="text-stone-800">مسابقه سرعتی:</strong> مشابه مسابقه عادی است، با این تفاوت که در هر دور ۸ سوال مطرح می‌شود که اجراکننده باید در مدت زمانی مشخص و در همان دور، به همه‌ی آن‌ها اشاره کند.
                  </p>
                  <p>
                    <strong className="text-stone-800">مسابقه صدابازی:</strong> یک نوع مسابقه سرعتی است که در آن شما ۱ دقیقه زمان دارید تا با درآوردن صدای ۵ کلمه نمایش داده شده در هر دور، امتیاز آن دور را از آن خود کنید.
                  </p>
                  <p>
                    <strong className="text-stone-800">مسابقه جنگی <span className="text-rose-600">(جدید)</span>:</strong> چند تیم به صورت همزمان برای مسابقه حاضر می‌شوند. تیمی که در پایان زمان مقرر مسابقه نوبتش باشد و به سوال پاسخ نداده باشد، بازنده خواهد بود. این روال تا حذف همه تیم‌ها و باقی ماندن یک تیم به عنوان برنده ادامه خواهد داشت.
                  </p>
                  <p>
                    <strong className="text-stone-800">مسابقه ۵ ثانیه‌ای <span className="text-rose-600">(جدید)</span>:</strong> از هر شخص حاضر در مسابقه، سوالی ۳ بخشی پرسیده خواهد شد که باید در ۵ ثانیه به آن‌ها پاسخ دهد تا امتیاز دریافت کند.
                  </p>
                </div>
              </div>
            )}

            {helpPage === 2 && (
              <div className="space-y-6 text-right">
                <div>
                  <div className="text-center text-sm font-black text-stone-600 mb-2">
                    تعداد تیم ها:
                  </div>
                  <div className="h-11 rounded-full bg-[#F1F3F6] flex items-center justify-between px-2 mb-3">
                    <span className="w-8 h-8 rounded-full bg-gradient-to-b from-amber-400 to-rose-600 text-white flex items-center justify-center font-black">
                      +
                    </span>
                    <span className="text-lg font-black">۶</span>
                    <span className="w-8 h-8 rounded-full bg-gradient-to-b from-amber-400 to-rose-600 text-white flex items-center justify-center font-black">
                      -
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-stone-600">
                    <strong className="text-stone-800">مسابقه عادی:</strong> در هر مسابقه می‌توانید بین ۲ تا ۶ تیم با تعداد اعضای نامحدود داشته باشید که هر تیم باید حداقل ۲ عضو داشته باشد.
                    <br />
                    برای <strong className="text-stone-800">مسابقه ۵ ثانیه‌ای</strong>، شما حداقل به ۲ نفر و حداکثر به ۶ نفر بازیکن احتیاج خواهید داشت و دیگر خبری از گروه‌بندی نیست.
                  </p>
                </div>

                <div>
                  <div className="text-center text-sm font-black text-stone-600 mb-2">
                    تعداد دورها:
                  </div>
                  <div className="h-11 rounded-full bg-[#F1F3F6] flex items-center justify-between px-2 mb-3">
                    <span className="w-8 h-8 rounded-full bg-gradient-to-b from-amber-400 to-rose-600 text-white flex items-center justify-center font-black">
                      +
                    </span>
                    <span className="text-lg font-black">۳</span>
                    <span className="w-8 h-8 rounded-full bg-gradient-to-b from-amber-400 to-rose-600 text-white flex items-center justify-center font-black">
                      -
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-stone-600">
                    <strong className="text-stone-800">تعداد دورها:</strong> می‌توانید بین ۳ تا ۳۰ دور برای هر مسابقه تعریف کنید. بهتر است تعداد دورها را بر اساس تعداد تیم‌ها و اعضای آن‌ها مشخص کنید تا مسابقه‌ای لذت‌بخش داشته باشید، به نحوی که همه‌ی اعضای تیم‌ها حداقل یک دور اجرا داشته باشند.
                  </p>
                </div>
              </div>
            )}

            {helpPage === 3 && (
              <div className="space-y-4 text-right">
                <div className="text-center text-sm font-black text-stone-600 mb-1">
                  زمان مسابقه:
                </div>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <div className="h-9 rounded-full bg-[#7CB342] text-white text-xs font-black flex items-center justify-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>خودکار</span>
                  </div>
                  <div className="h-9 rounded-full bg-[#EAECEF] text-stone-500 text-xs font-black flex items-center justify-center">
                    دستی
                  </div>
                </div>

                <div className="space-y-3 text-xs sm:text-sm leading-relaxed text-stone-600">
                  <p>
                    <strong className="text-stone-800">زمان مسابقه:</strong> این ویژگی فقط برای مسابقه عادی و جنگی قابل تغییر است که به شما امکان تنظیم زمان به صورت خودکار یا دستی را خواهد داد.
                  </p>
                  <p>
                    <strong className="text-stone-800">در حالت خودکار،</strong> مدت زمان هر دور از مسابقه بر اساس الگوریتم بازی و با توجه به سختی کلمه مشخص خواهد شد.
                  </p>
                  <p>
                    <strong className="text-stone-800">در حالت دستی،</strong> شما می‌توانید زمانی بین ۴۵ ثانیه تا ۵ دقیقه را برای مسابقه تعیین کنید. این زمان برای تمام سطوح سختی کلمه یکسان خواهد بود.
                  </p>
                  <p>
                    <strong className="text-amber-600">کلمه طلایی (۳۰ امتیازی):</strong> در صفحه انتخاب موضوع می‌توانید شانس خود را با کلمه طلایی ۳۰ امتیازی امتحان کنید؛ اما در صورت دادن پاسخ غلط به کلمه طلایی، از بازی حذف خواهید شد!
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Help Guide Bottom Navigation Buttons */}
          <div className="flex items-center justify-around pt-6">
            <GlossyCircleButton
              size="lg"
              ariaLabel="صفحه بعدی راهنما"
              onClick={() => {
                SoundEngine.playClick();
                if (helpPage < 3) {
                  setHelpPage((p) => (p + 1) as 1 | 2 | 3);
                } else {
                  setPhase('setup');
                }
              }}
            >
              <FastForward className="w-7 h-7 fill-white" />
            </GlossyCircleButton>

            {helpPage > 1 && (
              <GlossyCircleButton
                size="lg"
                ariaLabel="صفحه قبلی راهنما"
                onClick={() => {
                  SoundEngine.playClick();
                  setHelpPage((p) => (p - 1) as 1 | 2 | 3);
                }}
              >
                <Rewind className="w-7 h-7 fill-white" />
              </GlossyCircleButton>
            )}

            <GlossyCircleButton
              size="lg"
              ariaLabel="بستن راهنما"
              onClick={() => {
                SoundEngine.playClick();
                setPhase('setup');
              }}
            >
              <Power className="w-7 h-7 stroke-[2.5]" />
            </GlossyCircleButton>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCREEN C: ROUND SCOREBOARD (`دور ۱ از ۳` - Screenshot 689c3e94) */}
      {/* =================================================================== */}
      {phase === 'scoreboard' && (
        <>
          <div className="relative w-full max-w-md rounded-[38px] bg-white text-stone-800 px-5 pt-6 pb-6 shadow-[0_20px_50px_rgba(0,0,0,0.18)] border-4 border-white/90 mt-4 flex flex-col justify-between min-h-[460px]">
            <div>
              <GlossyPinkHeaderPill
                title={`دور ${toPersianDigits(currentRound)} از ${toPersianDigits(totalRounds)}`}
              />

              {turnBannerMessage && (
                <div className="mb-3 p-3 rounded-2xl bg-sky-50 border border-sky-200 text-sky-900 text-xs font-bold text-center">
                  {turnBannerMessage}
                </div>
              )}

              {/* Column Headers: نام تیم (Right) | امتیاز (Left) */}
              <div className="flex items-center justify-between px-4 mb-2 text-sm font-black text-stone-600">
                <span>نام تیم</span>
                <span>امتیاز</span>
              </div>

              {/* Team Rows */}
              <div className="space-y-3">
                {teams.map((t, idx) => {
                  const isCurrentTurn = idx === activeTeamIndex && t.status !== 'eliminated';
                  const isPlayed = t.status === 'played';
                  const isEliminated = t.status === 'eliminated';

                  return (
                    <div
                      key={t.id}
                      onClick={() => {
                        if (!isEliminated) {
                          SoundEngine.playClick();
                          setActiveTeamIndex(idx);
                        }
                      }}
                      className={`relative h-12 rounded-full px-4 flex items-center justify-between font-black text-base transition cursor-pointer ${
                        isCurrentTurn
                          ? 'bg-[#1DA1F2] text-white shadow-[0_6px_14px_rgba(29,161,242,0.35)]'
                          : isEliminated
                          ? 'bg-rose-100 text-rose-400 line-through opacity-75'
                          : 'bg-[#F1F3F6] text-stone-700 hover:bg-[#E5E9F0]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {/* Status Icon Badge on the Right edge */}
                        {isCurrentTurn ? (
                          <span className="w-8 h-8 -mr-2 rounded-full bg-[#1DA1F2] border-2 border-white shadow flex items-center justify-center">
                            <Play className="w-4 h-4 fill-white text-white" />
                          </span>
                        ) : isEliminated ? (
                          <span className="w-7 h-7 -mr-1 rounded-full bg-rose-500 border-2 border-white shadow flex items-center justify-center text-white">
                            <X className="w-4 h-4 stroke-[3]" />
                          </span>
                        ) : isPlayed ? (
                          <span className="w-7 h-7 -mr-1 rounded-full bg-[#7CB342] border-2 border-white shadow flex items-center justify-center text-white">
                            <Check className="w-4 h-4 stroke-[3]" />
                          </span>
                        ) : null}
                        <span>{t.name}</span>
                      </div>

                      <span className="text-lg font-black tabular-nums">
                        {toPersianDigits(t.score)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Legend inside Card (`نوبت بازی` | `بازی کرده` | `حذف شده`) */}
            <div className="mt-8 pt-3 border-t border-stone-200 flex items-center justify-around text-xs font-black text-stone-600">
              <div className="flex items-center gap-1.5">
                <span className="w-6 h-6 rounded-full bg-[#1DA1F2] text-white flex items-center justify-center shadow-sm">
                  <Play className="w-3 h-3 fill-white" />
                </span>
                <span>نوبت بازی</span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="w-6 h-6 rounded-full bg-[#7CB342] text-white flex items-center justify-center shadow-sm">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
                <span>بازی کرده</span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-sm">
                  <X className="w-3.5 h-3.5 stroke-[3]" />
                </span>
                <span>حذف شده</span>
              </div>
            </div>
          </div>

          {/* Bottom 3 Glossy Circular Action Buttons: Play (Right), Gavel (Center), Power (Left) */}
          <div className="w-full max-w-md flex items-center justify-around mt-6">
            <GlossyCircleButton
              size="xl"
              ariaLabel="شروع نوبت تیم"
              onClick={handlePressPlayFromScoreboard}
            >
              <Play className="w-10 h-10 fill-white ml-1" />
            </GlossyCircleButton>

            <GlossyCircleButton
              size="md"
              ariaLabel="پنل داور و ثبت خطا"
              onClick={() => {
                SoundEngine.playClick();
                setShowJudgeGavelModal(true);
              }}
            >
              <Gavel className="w-7 h-7 stroke-[2.5]" />
            </GlossyCircleButton>

            <GlossyCircleButton
              size="lg"
              ariaLabel="پایان یا خروج از مسابقه"
              onClick={() => {
                SoundEngine.playClick();
                setShowExitConfirm(true);
              }}
            >
              <Power className="w-8 h-8 stroke-[2.5]" />
            </GlossyCircleButton>
          </div>
        </>
      )}

      {/* =================================================================== */}
      {/* MODAL: JUDGE GAVEL SCORE & STATUS ADJUSTMENT */}
      {/* =================================================================== */}
      {showJudgeGavelModal && (
        <div
          onClick={() => setShowJudgeGavelModal(false)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[34px] bg-white text-stone-800 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div className="flex items-center gap-2">
                <Gavel className="w-5 h-5 text-rose-600" />
                <h3 className="text-lg font-black">داوری، جریمه خطا و ویرایش امتیاز</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowJudgeGavelModal(false)}
                className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {teams.map((t, idx) => (
                <div
                  key={t.id}
                  className="p-3 rounded-2xl bg-[#F4F6F9] flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-sm font-black">{t.name}</div>
                    <div className="text-[11px] text-stone-500">
                      امتیاز فعلی: {toPersianDigits(t.score)}
                      {t.status === 'eliminated' ? ' (حذف شده)' : ''}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playClick();
                        setTeams((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, score: item.score + 1 } : item
                          )
                        );
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black cursor-pointer"
                    >
                      +۱
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playClick();
                        setTeams((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, score: Math.max(0, item.score - 1) }
                              : item
                          )
                        );
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-black cursor-pointer"
                    >
                      -۱ خطا
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playClick();
                        setTeams((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  status:
                                    item.status === 'eliminated' ? 'pending' : 'eliminated',
                                }
                              : item
                          )
                        );
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                        t.status === 'eliminated'
                          ? 'bg-sky-600 text-white'
                          : 'bg-rose-600 text-white'
                      }`}
                    >
                      {t.status === 'eliminated' ? 'بازگردانی' : 'حذف'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowJudgeGavelModal(false)}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 text-white font-black text-sm cursor-pointer"
            >
              تأیید و بازگشت به جدول
            </button>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCREEN D: TOPIC SELECTION (`انتخاب موضوع` - Screenshot 6f5c1c72) */}
      {/* =================================================================== */}
      {phase === 'topic_select' && (
        <>
          <div className="relative w-full max-w-md rounded-[38px] bg-white text-stone-800 px-4 sm:px-5 pt-6 pb-5 shadow-[0_20px_50px_rgba(0,0,0,0.18)] border-4 border-white/90 mt-4">
            <GlossyPinkHeaderPill title="انتخاب موضوع" />

            <div className="text-center text-xs font-black text-stone-500 mb-3">
              نوبت اجرای «{activeTeam.name}» · امتیاز موضوع دلخواه را لمس کنید:
            </div>

            {/* Scrollable Category Rows with 3 Green Score Circles (`۳ ۵ ۷` for Proverbs, `۲ ۴ ۶` for others) */}
            <div className="space-y-2 max-h-[300px] sm:max-h-[360px] overflow-y-auto pr-1 pl-1">
              {pantoCategories.map((cat) => {
                const isProverbCat =
                  cat.id === 'panto_proverbs' || cat.name.includes('ضرب');
                const scores: [number, number, number] = isProverbCat
                  ? [3, 5, 7]
                  : [2, 4, 6];

                return (
                  <div
                    key={cat.id}
                    className="h-11 rounded-full bg-[#F1F3F6] px-4 flex items-center justify-between shadow-inner"
                  >
                    <span className="text-sm sm:text-base font-black text-stone-700 truncate pl-2">
                      {cat.name}
                    </span>

                    <div className="flex items-center gap-2 shrink-0" dir="ltr">
                      {scores.map((pts, sIdx) => {
                        const diff: 'easy' | 'medium' | 'hard' =
                          sIdx === 0 ? 'easy' : sIdx === 1 ? 'medium' : 'hard';
                        return (
                          <button
                            key={pts}
                            type="button"
                            onClick={() => handleSelectTopicAndPoints(cat.id, pts, diff)}
                            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-b from-[#9CCC65] to-[#689F38] hover:from-[#8BC34A] hover:to-[#558B2F] border-2 border-white shadow text-white font-black text-sm sm:text-base flex items-center justify-center transition active:scale-90 cursor-pointer"
                          >
                            {toPersianDigits(pts)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Golden 30-Point Word Footer inside Card (Exact match to Screenshot 6f5c1c72.jpg) */}
            <div className="mt-3 pt-2.5 border-t border-stone-200 flex items-center justify-between gap-3">
              <p className="text-xs font-black text-stone-600 leading-relaxed text-right flex-1">
                در صورت دادن پاسخ غلط به کلمه طلایی، از بازی حذف خواهید شد.
              </p>

              <button
                type="button"
                onClick={() => handleSelectTopicAndPoints('all', 30, 'golden')}
                aria-label="کلمه طلایی ۳۰ امتیازی"
                className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-[#FFE082] via-[#FFC107] to-[#FFA000] border-[3px] border-white shadow-[0_4px_12px_rgba(255,160,0,0.45)] text-white font-black text-base sm:text-lg flex items-center justify-center shrink-0 active:scale-95 cursor-pointer"
              >
                <span className="pointer-events-none absolute top-1 right-2 w-2.5 h-1 rounded-full bg-white/75 -rotate-12" />
                <span>{toPersianDigits(30)}</span>
              </button>
            </div>
          </div>

          {/* Bottom Back Button to return to Scoreboard */}
          <div className="w-full max-w-md flex items-center justify-center mt-3">
            <GlossyCircleButton
              size="md"
              ariaLabel="بازگشت به جدول امتیازات"
              onClick={() => {
                SoundEngine.playClick();
                setPhase('scoreboard');
              }}
            >
              <Rewind className="w-7 h-7 fill-white" />
            </GlossyCircleButton>
          </div>
        </>
      )}

      {/* =================================================================== */}
      {/* SCREEN E: FINAL PODIUM (`پایان مسابقه`) */}
      {/* =================================================================== */}
      {phase === 'finished' && (
        <div className="relative w-full max-w-md rounded-[38px] bg-white text-stone-800 px-6 pt-6 pb-7 shadow-2xl border-4 border-white mt-4 text-center">
          <GlossyPinkHeaderPill title="نتیجه نهایی مسابقه" />

          <Trophy className="w-16 h-16 text-amber-500 mx-auto mb-2" />
          <p className="text-xs font-black text-stone-500 mb-5">
            رده‌بندی تیم‌ها پس از پایان رقابت:
          </p>

          <div className="space-y-3 mb-6">
            {[...teams]
              .sort((a, b) => {
                if (a.status === 'eliminated' && b.status !== 'eliminated') return 1;
                if (a.status !== 'eliminated' && b.status === 'eliminated') return -1;
                return b.score - a.score;
              })
              .map((t, idx) => (
                <div
                  key={t.id}
                  className={`h-13 px-4 rounded-full flex items-center justify-between font-black ${
                    idx === 0 && t.status !== 'eliminated'
                      ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-stone-900 shadow-md'
                      : t.status === 'eliminated'
                      ? 'bg-rose-50 text-rose-400 line-through'
                      : 'bg-[#F1F3F6] text-stone-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base font-black">#{toPersianDigits(idx + 1)}</span>
                    <span>{t.name}</span>
                    {t.status === 'eliminated' && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-500 text-white no-underline">
                        حذف شده
                      </span>
                    )}
                  </div>
                  <span className="text-lg font-black">
                    {toPersianDigits(t.score)} امتیاز
                  </span>
                </div>
              ))}
          </div>

          <button
            type="button"
            onClick={() => {
              SoundEngine.playClick();
              setPhase('setup');
            }}
            className="w-full h-13 rounded-full bg-gradient-to-b from-[#FF6B9E] to-[#D92B6B] text-white font-black text-base shadow-lg cursor-pointer"
          >
            تعریف مسابقه جدید
          </button>
        </div>
      )}

      {/* Exit Guard Modal */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-[32px] bg-white text-stone-800 p-6 shadow-2xl text-center">
            <h3 className="text-lg font-black mb-2">خروج از مسابقه فعلی؟</h3>
            <p className="text-xs text-stone-600 leading-relaxed mb-5">
              می‌خواهید به صفحه تعریف مسابقه جدید بروید یا به لابی اصلی بازی دورهمی بازگردید؟
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  SoundEngine.playClick();
                  setShowExitConfirm(false);
                  setPhase('setup');
                }}
                className="w-full py-3 rounded-2xl bg-pink-600 text-white font-black text-xs cursor-pointer"
              >
                تعریف مسابقه جدید پانتومیم
              </button>
              <button
                type="button"
                onClick={() => {
                  SoundEngine.playClick();
                  setShowExitConfirm(false);
                  onExitToHub();
                }}
                className="w-full py-3 rounded-2xl bg-rose-600 text-white font-black text-xs cursor-pointer"
              >
                خروج به لابی اصلی برنامه
              </button>
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="w-full py-2.5 rounded-2xl bg-stone-200 text-stone-700 font-bold text-xs cursor-pointer"
              >
                ادامه همین مسابقه
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
