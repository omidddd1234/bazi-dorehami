import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Eye,
  EyeOff,
  RefreshCw,
  AlertTriangle,
  HelpCircle,
  Timer,
  X,
  Edit3,
  History,
  Play,
  Settings2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AppSettings,
  CodenamesCard as CodenamesCardItem,
  CodenamesClueLogItem,
  CodenamesGridSize,
  CodenamesStartingTeamOption,
  WordCategory,
} from '../types';
import {
  generateCodenamesBoardFromSeed,
  validateCodenamesClue,
} from '../utils/gameLogic';
import { SoundEngine } from '../utils/soundEngine';
import {
  CODENAMES_AGENT_AVATARS,
  CodenamesCardAgentSilhouetteSVG,
  CodenamesHalfBodyBustSVG,
  CodenamesRevealedCoverSVG,
  CodenamesSpyAvatarSVG,
} from './CodenamesPictureArt';

type CodenamesTurnPhase = 'spymaster_clue' | 'operative_guess';
const generateRandom4DigitSeed = (): string =>
  String(Math.floor(1000 + Math.random() * 9000));

const playClick = () => SoundEngine.playClick();
const playTick = () => SoundEngine.playTick();
const playWarningBeep = () => SoundEngine.playWarningBeep(2);
const playSuccess = () => SoundEngine.playSuccess();
const playAlarmExplosion = () => SoundEngine.playAlarmExplosion();
const triggerVibrate = (pattern: number | number[]) => SoundEngine.vibrate(pattern);

interface CodenamesCountdownTimerProps {
  initialSeconds: number;
  resetKey: number;
  isRunning: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  onToggleRun: () => void;
  onTimeUp: () => void;
}

const CodenamesCountdownTimer: React.FC<CodenamesCountdownTimerProps> = React.memo(
  ({
    initialSeconds,
    resetKey,
    isRunning,
    soundEnabled,
    vibrationEnabled,
    onToggleRun,
    onTimeUp,
  }) => {
    const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
    const onTimeUpRef = useRef(onTimeUp);

    useEffect(() => {
      onTimeUpRef.current = onTimeUp;
    }, [onTimeUp]);

    useEffect(() => {
      setSecondsLeft(initialSeconds);
    }, [initialSeconds, resetKey]);

    useEffect(() => {
      if (!isRunning) return;
      const interval = window.setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            window.clearInterval(interval);
            if (soundEnabled) playAlarmExplosion();
            if (vibrationEnabled) triggerVibrate([200, 100, 200]);
            onTimeUpRef.current();
            return 0;
          }
          if (prev <= 11 && soundEnabled) {
            playTick();
          }
          return prev - 1;
        });
      }, 1000);
      return () => window.clearInterval(interval);
    }, [isRunning, soundEnabled, vibrationEnabled]);

    return (
      <button
        type="button"
        onClick={() => {
          if (soundEnabled) playClick();
          onToggleRun();
        }}
        title="توقف / ادامه تایمر"
        className={`px-2.5 py-1 rounded-full text-xs font-black tabular-nums flex items-center gap-1 cursor-pointer ${
          secondsLeft <= 15
            ? 'bg-red-600 text-white'
            : 'bg-slate-900 text-amber-300'
        }`}
      >
        <Timer className="w-3.5 h-3.5" />
        <span>{secondsLeft} ثانیه</span>
      </button>
    );
  }
);

interface CodenamesGameViewProps {
  categories: WordCategory[];
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
  usedWordsHistory?: string[];
  onRecordUsedWords?: (words: string[]) => void;
  onBack: () => void;
  onOpenWordBank?: () => void;
  onOpenWordsModal?: () => void;
  onOpenTutorial: () => void;
}

type CodenamesScreenPhase = 'setup_lobby' | 'arena';
type SetupSubPicker = 'none' | 'grid' | 'starting_team' | 'timer';
type AvatarRoleSlot =
  | 'blueOperative'
  | 'blueSpymaster'
  | 'redOperative'
  | 'redSpymaster'
  | null;

export const CodenamesGameView: React.FC<CodenamesGameViewProps> = ({
  categories,
  settings,
  onUpdateSettings,
  onBack,
  onOpenWordBank,
  onOpenWordsModal,
  onOpenTutorial,
}) => {
  const handleOpenWords = () => {
    if (onOpenWordsModal) onOpenWordsModal();
    else if (onOpenWordBank) onOpenWordBank();
  };

  // Start directly in the Pass & Play Setup Lobby (`30f14c2a.jpg` / `55fabab9.jpg`)
  const [screenPhase, setScreenPhase] = useState<CodenamesScreenPhase>('setup_lobby');
  const [setupSubPicker, setSetupSubPicker] = useState<SetupSubPicker>('none');

  // Core Game Configuration (Words-Only, Team vs Team)
  const [gridSize, setGridSize] = useState<CodenamesGridSize>('5x4');
  const [startingTeamOption, setStartingTeamOption] =
    useState<CodenamesStartingTeamOption>('blue');
  const [seedCode, setSeedCode] = useState<string>(() => generateRandom4DigitSeed());

  // 4-Corner Characters State matching default in `fa4d7a25.jpg`:
  // 0: Man in suit adjusting tie (Blue Spymaster default)
  // 1: Short-haired woman with pearl necklace
  // 2: Young man looking over shoulder
  // 3: Dark-haired woman in leather jacket (Red Spymaster default)
  // 4: Man with sunglasses & mustache (Red Operative default)
  // 5: Blonde woman with sunglasses (Blue Operative default)
  const [blueOperativeAvatar, setBlueOperativeAvatar] = useState<number>(5);
  const [blueSpymasterAvatar, setBlueSpymasterAvatar] = useState<number>(0);
  const [redOperativeAvatar, setRedOperativeAvatar] = useState<number>(4);
  const [redSpymasterAvatar, setRedSpymasterAvatar] = useState<number>(3);

  const [blueOperativeName, setBlueOperativeName] = useState<string>('مأمور آبی');
  const [blueSpymasterName, setBlueSpymasterName] = useState<string>('سرگروه آبی');
  const [redOperativeName, setRedOperativeName] = useState<string>('مأمور قرمز');
  const [redSpymasterName, setRedSpymasterName] = useState<string>('سرگروه قرمز');
  const [editingNameSlot, setEditingNameSlot] = useState<AvatarRoleSlot>(null);

  // White-Background Square Character Picker (`6f4bd962.jpg` & `3dbb9eef.jpg`)
  const [avatarPickerSlot, setAvatarPickerSlot] = useState<AvatarRoleSlot>(null);

  // Active Match State
  const [cards, setCards] = useState<CodenamesCardItem[]>([]);
  const [, setStartingTeam] = useState<'red' | 'blue'>('blue');
  const [currentTurn, setCurrentTurn] = useState<'red' | 'blue'>('blue');
  const [turnPhase, setTurnPhase] = useState<CodenamesTurnPhase>('spymaster_clue');

  // Spymaster Key Map & Pass-Device Privacy Curtain (`8b60d379.jpg` & `85506d7b.jpg`)
  const [isSpymasterViewOpen, setIsSpymasterViewOpen] = useState<boolean>(false);
  const [showPassDeviceCurtain, setShowPassDeviceCurtain] = useState<boolean>(true);
  const [peekRevealedWords, setPeekRevealedWords] = useState<boolean>(false);

  // Spymaster Target Card Highlighting (ONLY own-team cards can be selected: `fa4d7a25.jpg`, `9cdef138.jpg`, `d4d12a6a.jpg`)
  const [spymasterTargetIndices, setSpymasterTargetIndices] = useState<number[]>([]);

  // Clue & Operative Guessing State (`7f48c3c2.jpg`, `a2609e8b.jpg`, `8bd27d46.jpg`)
  const [clueWordInput, setClueWordInput] = useState<string>('');
  const [clueModalError, setClueModalError] = useState<string | null>(null);
  const [activeClue, setActiveClue] = useState<CodenamesClueLogItem | null>(null);
  const [clueLog, setClueLog] = useState<CodenamesClueLogItem[]>([]);
  const [showClueHistoryModal, setShowClueHistoryModal] = useState<boolean>(false);
  const [guessesMadeInTurn, setGuessesMadeInTurn] = useState<number>(0);
  const [maxGuessesInTurn, setMaxGuessesInTurn] = useState<number>(1);
  const [lastTurnRevealedIndices, setLastTurnRevealedIndices] = useState<number[]>([]);
  const [statusBannerText, setStatusBannerText] = useState<string>(
    'سرگروه آبی، آماده نوبت خود شوید.'
  );

  // Optional Sandglass Timer (isolated into CodenamesCountdownTimer to prevent board re-renders)
  const [timerEnabled, setTimerEnabled] = useState<boolean>(
    settings.codenamesTimerEnabled ?? false
  );
  const [timerDurationSeconds, setTimerDurationSeconds] = useState<number>(
    settings.codenamesTimerSeconds || 90
  );
  const [timerResetKey, setTimerResetKey] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  // Spymaster Foul Bonus
  const [foulBonusTeam, setFoulBonusTeam] = useState<'red' | 'blue' | null>(null);

  // Winner & Post-Game Board (`5914e19e.jpg`, `974d5829.jpg`, `9dbe9dac.jpg`, `b3af5121.jpg`)
  const [winner, setWinner] = useState<'red' | 'blue' | null>(null);
  const [winReason, setWinReason] = useState<string>('');
  const [showFullVictoryScreen, setShowFullVictoryScreen] = useState<boolean>(false);
  const [assassinPoppedIndex, setAssassinPoppedIndex] = useState<number | null>(null);

  // Pool of active Codenames Persian words
  const codenamesWordPool = useMemo(() => {
    const activeCats = categories.filter(
      (c) => c.gameType === 'codenames' && c.enabled && c.words.length > 0
    );
    const words = activeCats.flatMap((c) =>
      c.words.filter((w) => w.selected !== false).map((w) => w.text)
    );
    if (words.length >= 25) return words;
    const allCats = categories.filter((c) => c.gameType === 'codenames');
    return allCats.flatMap((c) => c.words.map((w) => w.text));
  }, [categories]);

  // Initialize or regenerate board
  const initBoard = (
    targetSeed: string,
    targetGrid: CodenamesGridSize = gridSize,
    targetStartTeam: CodenamesStartingTeamOption = startingTeamOption,
    showCurtainOnInit = true
  ) => {
    const cleanSeed = targetSeed.trim() || generateRandom4DigitSeed();
    const board = generateCodenamesBoardFromSeed(
      cleanSeed,
      codenamesWordPool,
      'standard',
      {
        gridSize: targetGrid,
        deckType: 'words',
        startingTeamOption: targetStartTeam,
      }
    );

    const resolvedStartingTeam: 'red' | 'blue' =
      board.startingTeam === 'red' ? 'red' : 'blue';
    const finalCards = board.cards;

    setCards(finalCards);
    setStartingTeam(resolvedStartingTeam);
    setCurrentTurn(resolvedStartingTeam);
    setTurnPhase('spymaster_clue');
    setIsSpymasterViewOpen(!showCurtainOnInit);
    setShowPassDeviceCurtain(showCurtainOnInit);
    setSpymasterTargetIndices([]);
    setLastTurnRevealedIndices([]);
    setActiveClue(null);
    setClueLog([]);
    setClueWordInput('');
    setClueModalError(null);
    setGuessesMadeInTurn(0);
    setMaxGuessesInTurn(1);
    setFoulBonusTeam(null);
    setWinner(null);
    setWinReason('');
    setShowFullVictoryScreen(false);
    setAssassinPoppedIndex(null);
    setTimerRunning(false);
    setTimerDurationSeconds(settings.codenamesTimerSeconds || 90);
    setTimerResetKey((k) => k + 1);
    setSeedCode(cleanSeed);

    const starterName =
      resolvedStartingTeam === 'blue' ? blueSpymasterName : redSpymasterName;
    setStatusBannerText(
      showCurtainOnInit
        ? `${starterName}، آماده نوبت خود شوید.`
        : `${starterName}، سرنخ خود را بدهید.`
    );
  };

  useEffect(() => {
    initBoard(seedCode, gridSize, startingTeamOption, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleTimerRunning = useCallback(() => {
    setTimerRunning((r) => !r);
  }, []);

  const handleTimerExpired = useCallback(() => {
    setTimerRunning(false);
  }, []);

  // Remaining unrevealed counts for each team
  const redRemaining = useMemo(
    () => cards.filter((c) => c.role === 'red' && !c.revealed).length,
    [cards]
  );
  const blueRemaining = useMemo(
    () => cards.filter((c) => c.role === 'blue' && !c.revealed).length,
    [cards]
  );

  // Switch turn helper
  const switchTurn = (nextTeam?: 'red' | 'blue') => {
    const target: 'red' | 'blue' = nextTeam || (currentTurn === 'red' ? 'blue' : 'red');
    setActiveClue(null);
    setSpymasterTargetIndices([]);
    setGuessesMadeInTurn(0);
    setMaxGuessesInTurn(1);
    setClueWordInput('');
    setClueModalError(null);
    setTurnPhase('spymaster_clue');
    setIsSpymasterViewOpen(false);
    setTimerRunning(false);
    setTimerDurationSeconds(settings.codenamesTimerSeconds || 90);
    setTimerResetKey((k) => k + 1);
    setCurrentTurn(target);
    const nextSpymaster = target === 'blue' ? blueSpymasterName : redSpymasterName;
    setShowPassDeviceCurtain(true);
    setStatusBannerText(`${nextSpymaster}، آماده نوبت خود شوید.`);
  };

  // Spymaster Taps a Card:
  // ONLY unrevealed cards belonging to the Spymaster's own team color (`card.role === currentTurn`) can be selected!
  // Black (assassin), Neutral (beige), and Opponent cards CANNOT be selected!
  const handleToggleSpymasterTargetCard = (index: number) => {
    const card = cards[index];
    if (!card || card.revealed || winner) return;
    if (card.role !== currentTurn) {
      if (settings.soundEnabled) playWarningBeep();
      return;
    }
    if (settings.soundEnabled) playClick();

    setSpymasterTargetIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  // Register a Spymaster Clue (Single-word + Selected own-team card count)
  const handleRegisterClue = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = clueWordInput.trim();

    if (!trimmed) {
      return;
    }

    // Check for spaces (multi-word clue) -> show official blue error modal from `8bd27d46.jpg`
    if (/\s/.test(trimmed)) {
      setClueModalError('تنها سرنخِ تک‌کلمه‌ای مجاز است. بدون فاصله.');
      if (settings.soundEnabled) playWarningBeep();
      return;
    }

    const unrevealedWords = cards.filter((c) => !c.revealed).map((c) => c.word);
    const validation = validateCodenamesClue(trimmed, unrevealedWords);
    if (!validation.valid) {
      setClueModalError(validation.reason || 'سرنخ نامعتبر است.');
      if (settings.soundEnabled) playWarningBeep();
      return;
    }

    if (spymasterTargetIndices.length === 0) {
      setClueModalError('لطفاً ابتدا کارت‌های هم‌رنگ تیم خود را از روی جدول انتخاب کنید.');
      if (settings.soundEnabled) playWarningBeep();
      return;
    }

    if (settings.soundEnabled) playSuccess();

    const selectedCount = spymasterTargetIndices.length;
    // Extra Guess Rule (قانون حدس اضافه): Operatives can guess up to selectedCount + 1 cards!
    const allowedMaxGuesses = selectedCount + 1;

    const newClue: CodenamesClueLogItem = {
      id: `clue_${Date.now()}`,
      team: currentTurn,
      word: trimmed,
      countLabel: String(selectedCount),
      maxGuesses: allowedMaxGuesses,
      timestamp: new Date().toLocaleTimeString('fa-IR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      targetCardIndices: [...spymasterTargetIndices],
    };

    setActiveClue(newClue);
    setClueLog((prev) => [newClue, ...prev]);
    setGuessesMadeInTurn(0);
    setMaxGuessesInTurn(allowedMaxGuesses);
    setLastTurnRevealedIndices([]);
    setClueWordInput('');
    setSpymasterTargetIndices([]);
    setTurnPhase('operative_guess');
    setIsSpymasterViewOpen(false);

    const opName = currentTurn === 'blue' ? blueOperativeName : redOperativeName;
    setStatusBannerText(`${opName}، حدس‌های خود را بزنید (${selectedCount} حدس + ۱ حدس اضافه).`);

    if (timerEnabled) {
      setTimerDurationSeconds(settings.codenamesTimerSeconds || 90);
      setTimerResetKey((k) => k + 1);
      setTimerRunning(true);
    }
  };

  // Official Spymaster Foul Penalty
  const handleSpymasterFoul = () => {
    if (winner) return;
    if (settings.soundEnabled) playWarningBeep();
    if (settings.vibrationEnabled) triggerVibrate([150, 80, 150]);

    const opposingTeam: 'red' | 'blue' = currentTurn === 'red' ? 'blue' : 'red';
    setFoulBonusTeam(opposingTeam);
    switchTurn(opposingTeam);
  };

  // Operative taps an unrevealed card to guess (`7f48c3c2.jpg`, `a2609e8b.jpg`)
  const handleOperativeGuessCard = (index: number) => {
    const card = cards[index];
    if (!card || card.revealed || winner) return;

    if (foulBonusTeam) {
      const updated = cards.map((c, idx) => (idx === index ? { ...c, revealed: true } : c));
      setCards(updated);
      setFoulBonusTeam(null);
      if (settings.soundEnabled) playSuccess();

      const nextRed = updated.filter((c) => c.role === 'red' && !c.revealed).length;
      const nextBlue = updated.filter((c) => c.role === 'blue' && !c.revealed).length;
      if (nextRed === 0) {
        if (settings.soundEnabled) playAlarmExplosion();
        setWinner('red');
        setWinReason('تیم قرمز برنده شد.');
        setStatusBannerText('تیم قرمز برنده شد.');
        setShowFullVictoryScreen(true);
      } else if (nextBlue === 0) {
        if (settings.soundEnabled) playAlarmExplosion();
        setWinner('blue');
        setWinReason('تیم آبی برنده شد.');
        setStatusBannerText('تیم آبی برنده شد.');
        setShowFullVictoryScreen(true);
      }
      return;
    }

    const updatedCards = cards.map((c, idx) =>
      idx === index ? { ...c, revealed: true, revealedBy: currentTurn } : c
    );
    setCards(updatedCards);
    setLastTurnRevealedIndices((prev) => [...prev, index]);

    const newRedRem = updatedCards.filter((c) => c.role === 'red' && !c.revealed).length;
    const newBlueRem = updatedCards.filter((c) => c.role === 'blue' && !c.revealed).length;

    // 1. Black Assassin (`818d01cd.jpg`, `bb8f3d6e.jpg`, `5914e19e.jpg`) -> Instant loss!
    if (card.role === 'assassin') {
      if (settings.soundEnabled) playAlarmExplosion();
      if (settings.vibrationEnabled) triggerVibrate([400, 120, 400, 120, 500]);
      setTimerRunning(false);
      setAssassinPoppedIndex(index);
      const winningTeam: 'red' | 'blue' = currentTurn === 'red' ? 'blue' : 'red';
      setWinner(winningTeam);
      setWinReason(
        winningTeam === 'red' ? 'تیم قرمز برنده شد.' : 'تیم آبی برنده شد.'
      );
      setStatusBannerText(
        winningTeam === 'red' ? 'تیم قرمز برنده شد.' : 'تیم آبی برنده شد.'
      );
      setShowFullVictoryScreen(true);
      return;
    }

    // 2. Check if any team completed all their cards
    if (newRedRem === 0) {
      if (settings.soundEnabled) playAlarmExplosion();
      setWinner('red');
      setWinReason('تیم قرمز برنده شد.');
      setStatusBannerText('تیم قرمز برنده شد.');
      setShowFullVictoryScreen(true);
      setTimerRunning(false);
      return;
    }
    if (newBlueRem === 0) {
      if (settings.soundEnabled) playAlarmExplosion();
      setWinner('blue');
      setWinReason('تیم آبی برنده شد.');
      setStatusBannerText('تیم آبی برنده شد.');
      setShowFullVictoryScreen(true);
      setTimerRunning(false);
      return;
    }

    // 3. Evaluate guess outcome (including Extra Guess Rule: N + 1):
    // - Own team's card: decrement remaining count; if guessesMadeInTurn + 1 >= maxGuessesInTurn (N + 1), end turn automatically
    // - Neutral (Bystander) or Opponent's card: immediately end turn and switch to the other team's Spymaster!
    if (card.role === currentTurn) {
      if (settings.soundEnabled) playSuccess();
      const nextGuessesMade = guessesMadeInTurn + 1;
      setGuessesMadeInTurn(nextGuessesMade);

      const baseClueCount = activeClue
        ? Number(activeClue.countLabel) || maxGuessesInTurn - 1
        : maxGuessesInTurn - 1;

      if (nextGuessesMade >= maxGuessesInTurn) {
        switchTurn();
      } else if (nextGuessesMade === baseClueCount) {
        const opName = currentTurn === 'blue' ? blueOperativeName : redOperativeName;
        setStatusBannerText(
          `${opName}، کارت‌های این سرنخ پیدا شد! اکنون ۱ حدس اضافه دارید (یا پایان نوبت را بزنید).`
        );
      } else {
        const opName = currentTurn === 'blue' ? blueOperativeName : redOperativeName;
        setStatusBannerText(
          `${opName}، حدس‌های خود را بزنید (${nextGuessesMade} از ${baseClueCount} + ۱ حدس اضافه).`
        );
      }
    } else {
      if (settings.soundEnabled) playWarningBeep();
      if (settings.vibrationEnabled) triggerVibrate(150);
      switchTurn();
    }
  };

  // Spymaster colors are shown during Spymaster Clue phase (when curtain is dismissed) OR after game ends (`9dbe9dac.jpg`, `b3af5121.jpg`)
  const showSpymasterColors =
    (turnPhase === 'spymaster_clue' && !showPassDeviceCurtain) ||
    isSpymasterViewOpen ||
    winner !== null;

  const arenaBgStyle =
    (winner ? winner : currentTurn) === 'blue'
      ? 'from-[#186894] via-[#115175] to-[#0A344D]'
      : 'from-[#9E3824] via-[#7A2717] to-[#4D160B]';

  const handleSelectAvatarForSlot = (avatarId: number) => {
    if (settings.soundEnabled) playClick();
    if (avatarPickerSlot === 'blueOperative') setBlueOperativeAvatar(avatarId);
    if (avatarPickerSlot === 'blueSpymaster') setBlueSpymasterAvatar(avatarId);
    if (avatarPickerSlot === 'redOperative') setRedOperativeAvatar(avatarId);
    if (avatarPickerSlot === 'redSpymaster') setRedSpymasterAvatar(avatarId);
    setAvatarPickerSlot(null);
  };

  // Render the 6 White-Background Square Character Picker (`6f4bd962.jpg` & `3dbb9eef.jpg`)
  const renderAvatarGalleryModal = () => {
    if (!avatarPickerSlot) return null;
    const currentSelectedId =
      avatarPickerSlot === 'blueOperative'
        ? blueOperativeAvatar
        : avatarPickerSlot === 'blueSpymaster'
          ? blueSpymasterAvatar
          : avatarPickerSlot === 'redOperative'
            ? redOperativeAvatar
            : redSpymasterAvatar;

    return (
      <div
        className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        onClick={() => setAvatarPickerSlot(null)}
      >
        <div
          className="relative w-full max-w-2xl rounded-3xl bg-gradient-to-b from-[#E5B976] to-[#C99A55] border-[3px] border-white p-5 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.85)]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base sm:text-xl font-black text-slate-950">
              انتخاب شخصیت
            </h3>
            <button
              type="button"
              onClick={() => setAvatarPickerSlot(null)}
              className="w-10 h-10 rounded-full bg-gradient-to-b from-[#38BDF8] to-[#0284C7] border-2 border-white text-white flex items-center justify-center shadow-lg hover:scale-105 transition cursor-pointer"
              aria-label="بستن انتخاب شخصیت"
            >
              <X className="w-5 h-5 stroke-[3]" />
            </button>
          </div>

          {/* 3x2 Grid of White-Background Square Character Tiles (`6f4bd962.jpg`) */}
          <div dir="ltr" className="grid grid-cols-3 gap-4 sm:gap-6">
            {CODENAMES_AGENT_AVATARS.map((char) => {
              const isSelected = currentSelectedId === char.id;
              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => handleSelectAvatarForSlot(char.id)}
                  className={`relative aspect-square rounded-3xl overflow-hidden bg-white transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[5px] border-[#C6FF00] ring-4 ring-[#84CC16] scale-105 shadow-[0_0_24px_rgba(198,255,0,0.95)]'
                      : 'border-[4px] border-white hover:border-[#C6FF00] hover:scale-103 shadow-lg'
                  }`}
                >
                  <img
                    src={char.tileImg}
                    alt={char.nameFa}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // =========================================================================
  // PHASE 1: 4-CORNER CHARACTER SETUP LOBBY (`30f14c2a.jpg`, `55fabab9.jpg`, `2b362491.jpg`)
  // =========================================================================
  if (screenPhase === 'setup_lobby') {
    const startTeamLabel =
      startingTeamOption === 'blue'
        ? 'تیم آبی شروع می‌کند'
        : startingTeamOption === 'red'
          ? 'تیم قرمز شروع می‌کند'
          : 'شروع تصادفی';

    return (
      <div className="min-h-[100dvh] bg-gradient-to-r from-[#2186B9] via-[#D8B684] to-[#D84E24] text-slate-950 relative overflow-x-clip touch-pan-y flex flex-col justify-between pb-24 select-none">
        {/* Halftone Skyline Overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.5) 1.5px, transparent 1.5px)',
            backgroundSize: '14px 14px',
          }}
        />

        {/* Top White Metallic Header Bar (`55fabab9.jpg`) */}
        <div className="relative z-20 w-full bg-gradient-to-b from-[#F8FAFC] to-[#E2E8F0] border-b-4 border-slate-400/80 px-4 py-3 shadow-md flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (settings.soundEnabled) playClick();
                onOpenTutorial();
              }}
              title="آموزش بازی"
              className="w-10 h-10 rounded-full bg-gradient-to-b from-[#38BDF8] to-[#0284C7] border-2 border-white text-white flex items-center justify-center shadow cursor-pointer"
            >
              <HelpCircle className="w-5 h-5" />
            </button>

            <button
              type="button"
              data-testid="codenames-setup-sound-toggle-btn"
              onClick={() => {
                const nextSound = !settings.soundEnabled;
                SoundEngine.soundEnabled = nextSound;
                if (nextSound) playClick();
                onUpdateSettings({ ...settings, soundEnabled: nextSound });
              }}
              aria-label={settings.soundEnabled ? 'بستن صدا' : 'باز کردن صدا'}
              title={settings.soundEnabled ? 'بستن صدا' : 'باز کردن صدا'}
              className={`h-10 px-3 rounded-full border-2 border-white text-white text-xs font-black flex items-center gap-1.5 shadow cursor-pointer ${
                settings.soundEnabled
                  ? 'bg-gradient-to-b from-[#38BDF8] to-[#0284C7]'
                  : 'bg-gradient-to-b from-slate-500 to-slate-700'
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

          <h1 className="text-xl sm:text-2xl font-black text-slate-950 tracking-wide">
            بازی جدید
          </h1>

          <button
            type="button"
            onClick={() => {
              if (settings.soundEnabled) playClick();
              onBack();
            }}
            className="w-10 h-10 rounded-full bg-gradient-to-b from-[#38BDF8] to-[#0284C7] border-2 border-white text-white flex items-center justify-center shadow cursor-pointer"
            aria-label="بستن"
          >
            <X className="w-5 h-5 stroke-[3]" />
          </button>
        </div>

        {/* Main 3-Column Setup Stage matching `55fabab9.jpg` & `30f14c2a.jpg` */}
        <div
          dir="ltr"
          className="relative z-10 max-w-6xl w-full mx-auto px-4 py-4 my-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
        >
          {/* LEFT SIDE: Blue Operative (Top Circle) & Blue Spymaster (Bottom Bust) */}
          <div
            dir="rtl"
            className="lg:col-span-3 flex flex-row lg:flex-col items-center justify-around lg:justify-between gap-4"
          >
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={() => {
                  if (settings.soundEnabled) playClick();
                  setAvatarPickerSlot('blueOperative');
                }}
                className="relative group cursor-pointer"
                title="تغییر شخصیت مأمور آبی"
              >
                <CodenamesSpyAvatarSVG
                  avatarId={blueOperativeAvatar}
                  team="blue"
                  className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-xl group-hover:scale-105 transition"
                />
              </button>
              <div className="mt-2 bg-gradient-to-b from-[#FAF3E0] to-[#E8D8B5] border-2 border-white rounded-2xl px-3.5 py-1.5 shadow-md flex items-center gap-1.5">
                {editingNameSlot === 'blueOperative' ? (
                  <input
                    type="text"
                    autoFocus
                    value={blueOperativeName}
                    onChange={(e) => setBlueOperativeName(e.target.value)}
                    onBlur={() => setEditingNameSlot(null)}
                    onKeyDown={(e) => e.key === 'Enter' && setEditingNameSlot(null)}
                    className="w-24 bg-white text-slate-950 text-xs font-black px-1.5 py-0.5 rounded border border-sky-500 focus:outline-none"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingNameSlot('blueOperative')}
                    className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-stone-700 hover:text-slate-950 cursor-pointer"
                  >
                    <span>{blueOperativeName}</span>
                    <Edit3 className="w-3.5 h-3.5 text-stone-500" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={() => {
                  if (settings.soundEnabled) playClick();
                  setAvatarPickerSlot('blueSpymaster');
                }}
                className="relative group cursor-pointer"
                title="تغییر شخصیت سرگروه آبی"
              >
                <CodenamesHalfBodyBustSVG
                  avatarId={blueSpymasterAvatar}
                  team="blue"
                  className="w-32 h-36 sm:w-40 sm:h-44 drop-shadow-[0_10px_15px_rgba(0,0,0,0.45)] group-hover:scale-105 transition"
                />
              </button>
              <div className="-mt-3 relative z-10 bg-gradient-to-b from-[#FAF3E0] to-[#E8D8B5] border-2 border-white rounded-2xl px-3.5 py-1.5 shadow-md flex items-center gap-1.5">
                {editingNameSlot === 'blueSpymaster' ? (
                  <input
                    type="text"
                    autoFocus
                    value={blueSpymasterName}
                    onChange={(e) => setBlueSpymasterName(e.target.value)}
                    onBlur={() => setEditingNameSlot(null)}
                    onKeyDown={(e) => e.key === 'Enter' && setEditingNameSlot(null)}
                    className="w-24 bg-white text-slate-950 text-xs font-black px-1.5 py-0.5 rounded border border-sky-500 focus:outline-none"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingNameSlot('blueSpymaster')}
                    className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-stone-700 hover:text-slate-950 cursor-pointer"
                  >
                    <span>{blueSpymasterName}</span>
                    <Edit3 className="w-3.5 h-3.5 text-stone-500" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* CENTER COLUMN: Official Tan Selector Pills + Giant Orange START Button */}
          <div
            dir="rtl"
            className="lg:col-span-6 flex flex-col items-center justify-center space-y-4"
          >
            {/* Pill 1: Grid Size Selector (۵×۴ vs ۵×۵) */}
            <button
              type="button"
              data-testid="setup-grid-pill-btn"
              onClick={() => {
                if (settings.soundEnabled) playClick();
                setSetupSubPicker('grid');
              }}
              className="w-full max-w-md h-16 rounded-2xl bg-gradient-to-b from-[#F5DEC0] to-[#DFB98B] hover:from-[#FAF0CA] hover:to-[#E8C598] border-2 border-white shadow-[0_5px_0_rgba(0,0,0,0.25)] flex items-center overflow-hidden transition cursor-pointer"
            >
              <div className="w-20 h-full bg-white flex items-center justify-center border-l border-stone-300 shrink-0">
                <span className="font-mono text-xl font-black text-slate-950">
                  {gridSize === '5x5' ? '۵×۵' : '۵×۴'}
                </span>
              </div>
              <div className="flex-1 text-center px-3 font-black text-lg text-slate-950">
                {gridSize === '5x5' ? '۵×۵' : '۵×۴'}
              </div>
            </button>

            {/* Pill 2: Starting Team Selector (`2b362491.jpg`) */}
            <button
              type="button"
              data-testid="setup-start-team-pill-btn"
              onClick={() => {
                if (settings.soundEnabled) playClick();
                setSetupSubPicker('starting_team');
              }}
              className="w-full max-w-md h-16 rounded-2xl bg-gradient-to-b from-[#F5DEC0] to-[#DFB98B] hover:from-[#FAF0CA] hover:to-[#E8C598] border-2 border-white shadow-[0_5px_0_rgba(0,0,0,0.25)] flex items-center overflow-hidden transition cursor-pointer"
            >
              <div className="w-20 h-full bg-white flex items-center justify-center border-l border-stone-300 shrink-0">
                {startingTeamOption === 'blue' ? (
                  <span className="w-9 h-9 rounded-lg bg-[#0284C7] text-white font-black text-lg flex items-center justify-center shadow">
                    ۱
                  </span>
                ) : startingTeamOption === 'red' ? (
                  <span className="w-9 h-9 rounded-lg bg-[#DC2626] text-white font-black text-lg flex items-center justify-center shadow">
                    ۱
                  </span>
                ) : (
                  <span
                    className="w-9 h-9 rounded-lg text-white font-black text-lg flex items-center justify-center shadow"
                    style={{
                      background: 'linear-gradient(135deg, #0284C7 50%, #DC2626 50%)',
                    }}
                  >
                    ۱
                  </span>
                )}
              </div>
              <div className="flex-1 text-center px-3 font-black text-base sm:text-lg text-slate-950">
                {startTeamLabel}
              </div>
            </button>

            {/* Pill 3: Turn Time / Timer Selector (انتخاب زمان هر نوبت) */}
            <button
              type="button"
              data-testid="setup-timer-pill-btn"
              onClick={() => {
                if (settings.soundEnabled) playClick();
                setSetupSubPicker('timer');
              }}
              className="w-full max-w-md h-16 rounded-2xl bg-gradient-to-b from-[#F5DEC0] to-[#DFB98B] hover:from-[#FAF0CA] hover:to-[#E8C598] border-2 border-white shadow-[0_5px_0_rgba(0,0,0,0.25)] flex items-center overflow-hidden transition cursor-pointer"
            >
              <div className="w-20 h-full bg-white flex items-center justify-center border-l border-stone-300 shrink-0">
                <span
                  className={`w-9 h-9 rounded-lg text-white font-black text-xs flex items-center justify-center shadow ${
                    timerEnabled ? 'bg-amber-600' : 'bg-slate-600'
                  }`}
                >
                  <Timer className="w-5 h-5" />
                </span>
              </div>
              <div className="flex-1 text-center px-3 font-black text-base sm:text-lg text-slate-950">
                {timerEnabled
                  ? `زمان هر نوبت: ${settings.codenamesTimerSeconds || 90} ثانیه`
                  : 'زمان هر نوبت: بدون محدودیت'}
              </div>
            </button>

            {/* Giant Orange 3D START Button (`55fabab9.jpg`) */}
            <div className="pt-2 w-full max-w-md">
              <button
                type="button"
                data-testid="start-pass-and-play-btn"
                onClick={() => {
                  if (settings.soundEnabled) playClick();
                  setScreenPhase('arena');
                  initBoard(
                    generateRandom4DigitSeed(),
                    gridSize,
                    startingTeamOption,
                    true
                  );
                }}
                className="w-full py-4 rounded-2xl bg-gradient-to-b from-[#FF6B35] to-[#D94315] hover:from-[#FF7F50] hover:to-[#E84D1C] text-white font-black text-xl tracking-wide border-[3px] border-white shadow-[0_6px_0_#8C2708] active:translate-y-0.5 transition cursor-pointer"
              >
                شروع بازی
              </button>
            </div>
          </div>

          {/* RIGHT SIDE: Red Operative (Top Circle) & Red Spymaster (Bottom Bust) */}
          <div
            dir="rtl"
            className="lg:col-span-3 flex flex-row lg:flex-col items-center justify-around lg:justify-between gap-4"
          >
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={() => {
                  if (settings.soundEnabled) playClick();
                  setAvatarPickerSlot('redOperative');
                }}
                className="relative group cursor-pointer"
                title="تغییر شخصیت مأمور قرمز"
              >
                <CodenamesSpyAvatarSVG
                  avatarId={redOperativeAvatar}
                  team="red"
                  className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-xl group-hover:scale-105 transition"
                />
              </button>
              <div className="mt-2 bg-gradient-to-b from-[#FAF3E0] to-[#E8D8B5] border-2 border-white rounded-2xl px-3.5 py-1.5 shadow-md flex items-center gap-1.5">
                {editingNameSlot === 'redOperative' ? (
                  <input
                    type="text"
                    autoFocus
                    value={redOperativeName}
                    onChange={(e) => setRedOperativeName(e.target.value)}
                    onBlur={() => setEditingNameSlot(null)}
                    onKeyDown={(e) => e.key === 'Enter' && setEditingNameSlot(null)}
                    className="w-24 bg-white text-slate-950 text-xs font-black px-1.5 py-0.5 rounded border border-red-500 focus:outline-none"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingNameSlot('redOperative')}
                    className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-stone-700 hover:text-slate-950 cursor-pointer"
                  >
                    <span>{redOperativeName}</span>
                    <Edit3 className="w-3.5 h-3.5 text-stone-500" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={() => {
                  if (settings.soundEnabled) playClick();
                  setAvatarPickerSlot('redSpymaster');
                }}
                className="relative group cursor-pointer"
                title="تغییر شخصیت سرگروه قرمز"
              >
                <CodenamesHalfBodyBustSVG
                  avatarId={redSpymasterAvatar}
                  team="red"
                  className="w-32 h-36 sm:w-40 sm:h-44 drop-shadow-[0_10px_15px_rgba(0,0,0,0.45)] group-hover:scale-105 transition"
                />
              </button>
              <div className="-mt-3 relative z-10 bg-gradient-to-b from-[#FAF3E0] to-[#E8D8B5] border-2 border-white rounded-2xl px-3.5 py-1.5 shadow-md flex items-center gap-1.5">
                {editingNameSlot === 'redSpymaster' ? (
                  <input
                    type="text"
                    autoFocus
                    value={redSpymasterName}
                    onChange={(e) => setRedSpymasterName(e.target.value)}
                    onBlur={() => setEditingNameSlot(null)}
                    onKeyDown={(e) => e.key === 'Enter' && setEditingNameSlot(null)}
                    className="w-24 bg-white text-slate-950 text-xs font-black px-1.5 py-0.5 rounded border border-red-500 focus:outline-none"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingNameSlot('redSpymaster')}
                    className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-stone-700 hover:text-slate-950 cursor-pointer"
                  >
                    <span>{redSpymasterName}</span>
                    <Edit3 className="w-3.5 h-3.5 text-stone-500" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* SUB-PICKER OVERLAY 1: GRID SIZE (۵×۴ vs ۵×۵) */}
        {setupSubPicker === 'grid' && (
          <div
            className="fixed inset-0 z-50 bg-black/75 flex flex-col items-center justify-center p-4 space-y-4"
            onClick={() => setSetupSubPicker('none')}
          >
            <div
              className="w-full max-w-md space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              {(['5x4', '5x5'] as CodenamesGridSize[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    if (settings.soundEnabled) playClick();
                    setGridSize(g);
                    setSetupSubPicker('none');
                  }}
                  className={`w-full h-20 rounded-2xl border-2 border-white shadow-2xl flex items-center overflow-hidden transition transform hover:scale-102 cursor-pointer ${
                    gridSize === g
                      ? 'bg-gradient-to-b from-[#F7E3C6] to-[#E6C59A] ring-4 ring-amber-300'
                      : 'bg-gradient-to-b from-[#E5B879] to-[#C89654]'
                  }`}
                >
                  <div className="w-24 h-full bg-white flex items-center justify-center border-l border-stone-300 shrink-0">
                    <span className="font-mono text-2xl font-black text-slate-950">
                      {g === '5x5' ? '۵×۵' : '۵×۴'}
                    </span>
                  </div>
                  <div className="flex-1 text-center font-black text-2xl text-slate-950">
                    {g === '5x5' ? '۵×۵' : '۵×۴'}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* SUB-PICKER OVERLAY 2: STARTING TEAM — Matches `2b362491.jpg` */}
        {setupSubPicker === 'starting_team' && (
          <div
            className="fixed inset-0 z-50 bg-black/75 flex flex-col items-center justify-center p-4 space-y-4"
            onClick={() => setSetupSubPicker('none')}
          >
            <div
              className="w-full max-w-md space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              {(
                [
                  {
                    id: 'blue',
                    label: 'تیم آبی شروع می‌کند',
                    badgeBg: '#0284C7',
                  },
                  {
                    id: 'red',
                    label: 'تیم قرمز شروع می‌کند',
                    badgeBg: '#DC2626',
                  },
                  {
                    id: 'random',
                    label: 'شروع تصادفی',
                    badgeBg: 'linear-gradient(135deg, #0284C7 50%, #DC2626 50%)',
                  },
                ] as { id: CodenamesStartingTeamOption; label: string; badgeBg: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    if (settings.soundEnabled) playClick();
                    setStartingTeamOption(opt.id);
                    setSetupSubPicker('none');
                  }}
                  className={`w-full h-20 rounded-2xl border-2 border-white shadow-2xl flex items-center overflow-hidden transition transform hover:scale-102 cursor-pointer ${
                    startingTeamOption === opt.id
                      ? 'bg-gradient-to-b from-[#F7E3C6] to-[#E6C59A] ring-4 ring-amber-300'
                      : 'bg-gradient-to-b from-[#E5B879] to-[#C89654]'
                  }`}
                >
                  <div className="w-24 h-full bg-white flex items-center justify-center border-l border-stone-300 shrink-0">
                    <span
                      className="w-11 h-11 rounded-xl text-white font-black text-xl flex items-center justify-center shadow"
                      style={{ background: opt.badgeBg }}
                    >
                      ۱
                    </span>
                  </div>
                  <div className="flex-1 text-center font-black text-lg text-slate-950 px-3">
                    {opt.label}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* SUB-PICKER OVERLAY 3: TURN TIMER SELECTION (انتخاب زمان در بازی اسم رمز) */}
        {setupSubPicker === 'timer' && (
          <div
            className="fixed inset-0 z-50 bg-black/75 flex flex-col items-center justify-center p-4 space-y-3"
            onClick={() => setSetupSubPicker('none')}
          >
            <div
              className="w-full max-w-md space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              {(
                [
                  { enabled: false, seconds: 90, badge: '∞', label: 'بدون محدودیت زمان' },
                  { enabled: true, seconds: 60, badge: '۶۰', label: '۶۰ ثانیه (۱ دقیقه)' },
                  { enabled: true, seconds: 90, badge: '۹۰', label: '۹۰ ثانیه (۱.۵ دقیقه)' },
                  { enabled: true, seconds: 120, badge: '۱۲۰', label: '۱۲۰ ثانیه (۲ دقیقه)' },
                  { enabled: true, seconds: 180, badge: '۱۸۰', label: '۱۸۰ ثانیه (۳ دقیقه)' },
                ] as const
              ).map((opt) => {
                const isSelected =
                  (!opt.enabled && !timerEnabled) ||
                  (opt.enabled &&
                    timerEnabled &&
                    (settings.codenamesTimerSeconds || 90) === opt.seconds);
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      if (settings.soundEnabled) playClick();
                      setTimerEnabled(opt.enabled);
                      setTimerDurationSeconds(opt.seconds);
                      setTimerResetKey((k) => k + 1);
                      onUpdateSettings({
                        ...settings,
                        codenamesTimerEnabled: opt.enabled,
                        codenamesTimerSeconds: opt.seconds,
                      });
                      setSetupSubPicker('none');
                    }}
                    className={`w-full h-16 rounded-2xl border-2 border-white shadow-2xl flex items-center overflow-hidden transition transform hover:scale-102 cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-b from-[#F7E3C6] to-[#E6C59A] ring-4 ring-amber-300'
                        : 'bg-gradient-to-b from-[#E5B879] to-[#C89654]'
                    }`}
                  >
                    <div className="w-24 h-full bg-white flex items-center justify-center border-l border-stone-300 shrink-0">
                      <span
                        className={`w-11 h-11 rounded-xl text-white font-black text-base flex items-center justify-center shadow ${
                          opt.enabled ? 'bg-amber-600' : 'bg-slate-600'
                        }`}
                      >
                        {opt.badge}
                      </span>
                    </div>
                    <div className="flex-1 text-center font-black text-base sm:text-lg text-slate-950 px-3">
                      {opt.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* White-Background Square Character Picker Modal (`6f4bd962.jpg`) */}
        {renderAvatarGalleryModal()}
      </div>
    );
  }

  // =========================================================================
  // PHASE 2: FULL-SCREEN VICTORY SCREEN (`5914e19e.jpg` & `974d5829.jpg`)
  // =========================================================================
  if (showFullVictoryScreen && winner) {
    const isRedWin = winner === 'red';
    const bgGrad = isRedWin
      ? 'from-[#6B1D14] via-[#4D130C] to-[#2B0905]'
      : 'from-[#10497E] via-[#0B3157] to-[#061A30]';

    return (
      <div
        className={`min-h-[100dvh] bg-gradient-to-b ${bgGrad} text-white relative overflow-x-clip touch-pan-y flex flex-col justify-between p-6 pb-28 select-none`}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.4) 1.5px, transparent 1.5px)',
            backgroundSize: '14px 14px',
          }}
        />

        <div className="relative z-10 max-w-3xl w-full mx-auto pt-8 text-center">
          <div className="inline-block w-full max-w-2xl bg-black/60 border-y-2 border-white/85 py-3.5 px-6 shadow-2xl">
            <h1
              className={`text-3xl sm:text-5xl font-black tracking-wider ${
                isRedWin ? 'text-[#E0532C]' : 'text-[#38BDF8]'
              }`}
            >
              {isRedWin ? 'تیم قرمز برنده شد' : 'تیم آبی برنده شد'}
            </h1>
          </div>
        </div>

        <div
          dir="ltr"
          className="relative z-10 max-w-5xl w-full mx-auto my-auto flex flex-col sm:flex-row items-center justify-between gap-8 px-4"
        >
          <div className="flex flex-col items-center">
            <span className="text-base sm:text-lg font-black text-white mb-2">
              {isRedWin ? redSpymasterName : blueSpymasterName}
            </span>
            <CodenamesHalfBodyBustSVG
              avatarId={isRedWin ? redSpymasterAvatar : blueSpymasterAvatar}
              team={isRedWin ? 'red' : 'blue'}
              className="w-44 h-48 sm:w-52 sm:h-56 drop-shadow-[0_12px_20px_rgba(0,0,0,0.7)]"
            />
          </div>

          <div dir="rtl" className="flex flex-col items-center space-y-3">
            <button
              type="button"
              data-testid="victory-continue-btn"
              onClick={() => {
                if (settings.soundEnabled) playClick();
                setShowFullVictoryScreen(false);
              }}
              className="px-14 py-4 rounded-full bg-gradient-to-b from-[#FF6B35] to-[#D94315] hover:from-[#FF7F50] hover:to-[#E84D1C] text-white font-black text-xl border-[3px] border-white shadow-[0_6px_0_#7C2308] cursor-pointer"
            >
              ادامه
            </button>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-base sm:text-lg font-black text-white mb-2">
              {isRedWin ? redOperativeName : blueOperativeName}
            </span>
            <CodenamesSpyAvatarSVG
              avatarId={isRedWin ? redOperativeAvatar : blueOperativeAvatar}
              team={isRedWin ? 'red' : 'blue'}
              className="w-36 h-36 sm:w-44 sm:h-44 drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)]"
            />
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // PHASE 3: MAIN GAME ARENA (`fa4d7a25.jpg`, `7f48c3c2.jpg`, `8b60d379.jpg`, `9dbe9dac.jpg`)
  // =========================================================================
  const selectedCount = spymasterTargetIndices.length;

  return (
    <div
      className={`min-h-[100dvh] bg-gradient-to-b ${arenaBgStyle} text-[#F6F4EC] pb-28 select-none transition-colors duration-300 relative overflow-x-clip touch-pan-y`}
    >
      {/* Halftone Dot Pattern Overlay (absolute instead of fixed to avoid scroll repaints on mobile) */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.45) 1.5px, transparent 1.5px)',
          backgroundSize: '12px 12px',
        }}
      />

      {/* TOP WHITE/CREAM STATUS RIBBON BAR (`fa4d7a25.jpg` & `9cdef138.jpg`) */}
      <div
        className={`relative z-20 w-full border-b-4 px-3 sm:px-6 py-2 shadow-lg flex items-center justify-between gap-2 ${
          (winner ? winner : currentTurn) === 'blue'
            ? 'bg-gradient-to-b from-[#E6F4FE] to-[#CCE7FA] border-[#7DD3FC] text-slate-950'
            : 'bg-gradient-to-b from-[#FEE7E2] to-[#F9CEC4] border-[#FCA5A5] text-slate-950'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="open-codenames-setup-btn"
            onClick={() => {
              if (settings.soundEnabled) playClick();
              setScreenPhase('setup_lobby');
            }}
            title="تنظیمات بازی جدید"
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-white text-white flex items-center justify-center shadow cursor-pointer ${
              (winner ? winner : currentTurn) === 'red'
                ? 'bg-gradient-to-b from-[#F87171] to-[#DC2626]'
                : 'bg-gradient-to-b from-[#38BDF8] to-[#0284C7]'
            }`}
          >
            <Settings2 className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {/* Hanging White Bookmark Clue History Log Ribbon (`fa4d7a25.jpg`) */}
          <button
            type="button"
            onClick={() => setShowClueHistoryModal(true)}
            title="تاریخچه سرنخ‌ها"
            className="relative px-2.5 py-1.5 rounded-b-xl bg-white hover:bg-stone-100 border-2 border-stone-300 text-stone-700 shadow flex items-center gap-1 cursor-pointer"
          >
            <History className="w-4 h-4" />
            {clueLog.length > 0 && (
              <span className="text-[11px] font-black text-slate-950">{clueLog.length}</span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenTutorial}
            title="آموزش بازی"
            className="w-9 h-9 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 border-2 border-white shadow flex items-center justify-center cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>

        <div className="text-center flex-1 px-2">
          <p className="text-xs sm:text-xl font-black tracking-wide text-slate-950">
            <span
              className={
                (winner ? winner : currentTurn) === 'blue'
                  ? 'text-[#0284C7]'
                  : 'text-[#DC2626]'
              }
            >
              {statusBannerText}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {timerEnabled && (
            <CodenamesCountdownTimer
              initialSeconds={timerDurationSeconds}
              resetKey={timerResetKey}
              isRunning={timerRunning && !winner}
              soundEnabled={settings.soundEnabled}
              vibrationEnabled={settings.vibrationEnabled}
              onToggleRun={handleToggleTimerRunning}
              onTimeUp={handleTimerExpired}
            />
          )}

          <button
            type="button"
            data-testid="codenames-arena-sound-toggle-btn"
            onClick={() => {
              const nextSound = !settings.soundEnabled;
              SoundEngine.soundEnabled = nextSound;
              if (nextSound) playClick();
              onUpdateSettings({ ...settings, soundEnabled: nextSound });
            }}
            aria-label={settings.soundEnabled ? 'بستن صدا' : 'باز کردن صدا'}
            title={settings.soundEnabled ? 'بستن صدا' : 'باز کردن صدا'}
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-white text-white flex items-center justify-center shadow cursor-pointer ${
              settings.soundEnabled
                ? (winner ? winner : currentTurn) === 'red'
                  ? 'bg-gradient-to-b from-[#F87171] to-[#DC2626]'
                  : 'bg-gradient-to-b from-[#38BDF8] to-[#0284C7]'
                : 'bg-gradient-to-b from-slate-500 to-slate-700'
            }`}
          >
            {settings.soundEnabled ? (
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : (
              <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (settings.soundEnabled) playClick();
              onBack();
            }}
            title="خروج"
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-white text-white flex items-center justify-center shadow cursor-pointer ${
              (winner ? winner : currentTurn) === 'red'
                ? 'bg-gradient-to-b from-[#F87171] to-[#DC2626]'
                : 'bg-gradient-to-b from-[#38BDF8] to-[#0284C7]'
            }`}
          >
            <X className="w-5 h-5 stroke-[3]" />
          </button>
        </div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-2.5 sm:px-4 pt-3">
        {/* MOBILE SCORE & CHARACTER STRIP (Visible on screens < lg) */}
        <div className="grid grid-cols-3 gap-2 mb-2 lg:hidden">
          <div className="rounded-2xl p-2 bg-sky-950/70 border border-sky-400/50 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setAvatarPickerSlot('blueOperative')}
              className="shrink-0 cursor-pointer"
            >
              <CodenamesSpyAvatarSVG
                avatarId={blueOperativeAvatar}
                team="blue"
                className="w-10 h-10"
              />
            </button>
            <div className="text-center">
              <div className="text-[10px] font-black text-sky-200">{blueSpymasterName}</div>
              <div className="text-2xl font-black text-sky-300 leading-none tabular-nums">
                {blueRemaining}
              </div>
            </div>
          </div>

          <div className="rounded-2xl p-2 bg-black/45 border border-white/15 flex flex-col items-center justify-center gap-1">
            <button
              type="button"
              data-testid="spymaster-toggle-btn"
              onClick={() => {
                if (settings.soundEnabled) playClick();
                if (isSpymasterViewOpen) {
                  setIsSpymasterViewOpen(false);
                } else {
                  setShowPassDeviceCurtain(true);
                }
              }}
              className={`w-full py-1.5 px-2 rounded-xl text-[11px] font-black flex items-center justify-center gap-1 transition cursor-pointer ${
                showSpymasterColors
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'bg-white/15 text-amber-200 hover:bg-white/25'
              }`}
            >
              {showSpymasterColors ? (
                <EyeOff className="w-3.5 h-3.5" />
              ) : (
                <Eye className="w-3.5 h-3.5" />
              )}
              <span>{showSpymasterColors ? 'مخفی کردن نقشه' : 'نقشه سرگروه'}</span>
            </button>
          </div>

          <div className="rounded-2xl p-2 bg-red-950/70 border border-red-400/50 flex items-center justify-between">
            <div className="text-center">
              <div className="text-[10px] font-black text-red-200">{redSpymasterName}</div>
              <div className="text-2xl font-black text-red-300 leading-none tabular-nums">
                {redRemaining}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAvatarPickerSlot('redOperative')}
              className="shrink-0 cursor-pointer"
            >
              <CodenamesSpyAvatarSVG
                avatarId={redOperativeAvatar}
                team="red"
                className="w-10 h-10"
              />
            </button>
          </div>
        </div>

        {/* Spymaster Foul Bonus Alert Banner */}
        {foulBonusTeam && (
          <div className="mb-2 p-2.5 rounded-2xl bg-amber-500/25 border-2 border-amber-300 text-amber-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-black">
              <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0" />
              <span>
                جریمه خطای سرگروه! سرگروه تیم {foulBonusTeam === 'red' ? 'قرمز' : 'آبی'} می‌تواند ۱ کارت هم‌رنگ تیم خود را به عنوان پاداش آشکار کند.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setFoulBonusTeam(null)}
              className="text-xs font-bold bg-black/50 px-2.5 py-1 rounded-xl border border-white/20 shrink-0 cursor-pointer"
            >
              رد کردن
            </button>
          </div>
        )}

        {/* MAIN 3-COLUMN ARENA (`fa4d7a25.jpg`, `7f48c3c2.jpg`, `9dbe9dac.jpg`) */}
        <div
          dir="ltr"
          className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch"
        >
          {/* LEFT COLUMN (Desktop): Blue Operative Circle, Giant 3D Score & Half-Body Blue Spymaster */}
          <div
            dir="rtl"
            className="hidden lg:flex lg:col-span-2 flex-col justify-between items-center py-2"
          >
            <div className="flex flex-col items-center text-center">
              <button
                type="button"
                onClick={() => setAvatarPickerSlot('blueOperative')}
                className="relative group cursor-pointer"
                title="تغییر شخصیت مأمور آبی"
              >
                <CodenamesSpyAvatarSVG
                  avatarId={blueOperativeAvatar}
                  team="blue"
                  className="w-20 h-20 drop-shadow-lg group-hover:scale-105 transition"
                />
              </button>
              <span className="mt-1.5 text-xs font-black text-white drop-shadow">
                {blueOperativeName}
              </span>
            </div>

            <div className="my-2 text-center">
              <div
                className="text-7xl font-black text-[#38BDF8] drop-shadow-[0_6px_0_#0369A1] tabular-nums leading-none"
                aria-label="کارت‌های باقی‌مانده تیم آبی"
              >
                {blueRemaining}
              </div>
            </div>

            <div className="flex flex-col items-center text-center">
              <span className="mb-1.5 text-xs font-black text-white drop-shadow">
                {blueSpymasterName}
              </span>
              <button
                type="button"
                onClick={() => setAvatarPickerSlot('blueSpymaster')}
                className="relative group cursor-pointer"
                title="تغییر شخصیت سرگروه آبی"
              >
                <CodenamesHalfBodyBustSVG
                  avatarId={blueSpymasterAvatar}
                  team="blue"
                  className="w-32 h-36 drop-shadow-[0_10px_16px_rgba(0,0,0,0.65)] group-hover:scale-105 transition"
                />
              </button>
            </div>
          </div>

          {/* CENTER COLUMN: THE 5x4 OR 5x5 DOSSIER GRID */}
          <div
            dir="rtl"
            className="lg:col-span-8 relative flex flex-col justify-center"
          >
            {/* IN-ARENA PASS-DEVICE PRIVACY CURTAIN OVERLAY (`8b60d379.jpg` & `85506d7b.jpg`) */}
            {showPassDeviceCurtain && !winner ? (
              <div
                className={`relative min-h-[340px] sm:min-h-[410px] rounded-3xl border-[3px] shadow-2xl flex flex-col items-center justify-center p-6 text-center ${
                  currentTurn === 'red'
                    ? 'bg-[#3C130B]/95 border-[#854D3D]'
                    : 'bg-[#0C2738]/95 border-[#3E6B89]'
                }`}
              >
                <div
                  className={`mb-5 ${
                    currentTurn === 'red' ? 'text-[#F87171]' : 'text-[#38BDF8]'
                  }`}
                >
                  <EyeOff className="w-20 h-20 stroke-[2.2] mx-auto" />
                </div>

                <div className="max-w-md space-y-7">
                  <h2 className="text-lg sm:text-2xl font-black text-white leading-relaxed">
                    سرگروه: صفحه را مخفی کنید
                    <br />
                    سپس دکمه را بزنید
                  </h2>

                  <button
                    type="button"
                    data-testid="reveal-spymaster-map-btn"
                    onClick={() => {
                      if (settings.soundEnabled) playClick();
                      setShowPassDeviceCurtain(false);
                      setIsSpymasterViewOpen(true);
                      const spyName =
                        currentTurn === 'blue' ? blueSpymasterName : redSpymasterName;
                      setStatusBannerText(`${spyName}، سرنخ خود را بدهید.`);
                      if (timerEnabled) {
                        setTimerDurationSeconds(settings.codenamesTimerSeconds || 90);
                        setTimerResetKey((k) => k + 1);
                        setTimerRunning(true);
                      }
                    }}
                    className={`px-14 py-4 rounded-2xl text-white font-black text-xl tracking-wider border-[3px] border-white active:translate-y-0.5 transition cursor-pointer ${
                      currentTurn === 'red'
                        ? 'bg-gradient-to-b from-[#FF7B54] to-[#E0431B] hover:from-[#FF8F6B] hover:to-[#EE4E24] shadow-[0_6px_0_#8C2309]'
                        : 'bg-gradient-to-b from-[#22C1F5] to-[#0088CC] hover:from-[#48CEFA] hover:to-[#0099E6] shadow-[0_6px_0_#005280]'
                    }`}
                  >
                    نمایش
                  </button>
                </div>
              </div>
            ) : (
              /* THE 5x4 OR 5x5 DOSSIER CARDS GRID (`fa4d7a25.jpg`, `7f48c3c2.jpg`, `9dbe9dac.jpg`) */
              <div
                data-testid="codenames-grid"
                className="grid grid-cols-5 gap-2 sm:gap-3 p-1 sm:p-2"
              >
                {cards.map((card) => {
                  const isSpymasterTarget = spymasterTargetIndices.includes(card.index);
                  const isRecentlyRevealedInTurn = lastTurnRevealedIndices.includes(
                    card.index
                  );
                  const isAssassinPopped = assassinPoppedIndex === card.index;

                  // Authentic CGE Card Styling (`fa4d7a25.jpg` & `7f48c3c2.jpg`)
                  let outerFrameClass =
                    'bg-gradient-to-b from-[#F5D6B3] to-[#DFB68C] border-[#FCEAD2]';
                  let topTabClass =
                    'bg-gradient-to-r from-[#E4B88B] to-[#D4A373] border-b-2 border-[#C28D5C] text-[#B07D4F]';
                  let wordPlateClass = 'bg-[#FFFFFF] text-[#111827]';

                  if (showSpymasterColors && !card.revealed) {
                    if (card.role === 'blue') {
                      outerFrameClass =
                        'bg-gradient-to-b from-[#3EC6F2] to-[#1AA3D8] border-[#93E3FC]';
                      topTabClass =
                        'bg-gradient-to-r from-[#0284C7] to-[#0369A1] border-b-2 border-[#075985] text-[#38BDF8]';
                      wordPlateClass = 'bg-[#FFFFFF] text-[#09090B]';
                    } else if (card.role === 'red') {
                      outerFrameClass =
                        'bg-gradient-to-b from-[#F59B56] to-[#E67833] border-[#FCD0A1]';
                      topTabClass =
                        'bg-gradient-to-r from-[#DC4926] to-[#C23819] border-b-2 border-[#99250C] text-[#FB923C]';
                      wordPlateClass = 'bg-[#FFFFFF] text-[#09090B]';
                    } else if (card.role === 'assassin') {
                      outerFrameClass =
                        'bg-gradient-to-b from-[#A1A1AA] to-[#71717A] border-[#D4D4D8]';
                      topTabClass =
                        'bg-gradient-to-r from-[#3F3F46] to-[#27272A] border-b-2 border-[#18181B] text-[#18181B]';
                      wordPlateClass = 'bg-[#FFFFFF] text-[#09090B]';
                    }
                  }

                  // Lime-Green Selection / Revealed Border (`fa4d7a25.jpg`, `7f48c3c2.jpg`, `a2609e8b.jpg`)
                  const highlightRing = isSpymasterTarget
                    ? '!bg-[#B8FF01] !border-[#D9FF66] ring-4 ring-[#A3E635] scale-[1.03] z-20 shadow-[0_0_20px_rgba(184,255,1,0.95)]'
                    : isRecentlyRevealedInTurn && card.revealed
                      ? 'ring-[3px] ring-[#A3E635] border-[#B8FF01]'
                      : '';

                  const assassinScale = isAssassinPopped
                    ? 'scale-110 z-30 shadow-[0_14px_35px_rgba(0,0,0,0.9)]'
                    : '';

                  const wordLen = card.word.length;
                  const fontSizeClass =
                    wordLen > 12
                      ? 'text-[10px] sm:text-xs leading-tight'
                      : wordLen > 7
                        ? 'text-xs sm:text-sm leading-tight'
                        : 'text-xs sm:text-base leading-snug';

                  return (
                    <div
                      key={card.index}
                      className={`relative rounded-xl border-2 transition-all overflow-hidden select-none ${
                        gridSize === '5x4'
                          ? 'min-h-[72px] sm:min-h-[92px]'
                          : 'min-h-[60px] sm:min-h-[76px]'
                      } ${outerFrameClass} ${highlightRing} ${assassinScale} shadow-[0_4px_0_rgba(0,0,0,0.45)]`}
                    >
                      <button
                        type="button"
                        data-testid={`codenames-card-${card.index}`}
                        onClick={() => {
                          if (card.revealed || winner) return;

                          if (turnPhase === 'spymaster_clue') {
                            handleToggleSpymasterTargetCard(card.index);
                            return;
                          }

                          handleOperativeGuessCard(card.index);
                        }}
                        className={`w-full h-full flex flex-col justify-between text-center cursor-pointer focus:outline-none ${
                          card.revealed && !peekRevealedWords ? 'p-0' : 'p-1.5 sm:p-2'
                        }`}
                      >
                        {card.revealed && !peekRevealedWords ? (
                          <div className="relative w-full h-full min-h-[68px] sm:min-h-[88px] overflow-hidden">
                            <CodenamesRevealedCoverSVG
                              role={card.role}
                              variant={card.coverVariant}
                              className="absolute inset-0 w-full h-full"
                            />
                          </div>
                        ) : (
                          <div className="w-full h-full rounded-lg overflow-hidden flex flex-col shadow-inner border border-black/15">
                            {/* Top Shaded Header Strip with Agent Silhouette on Right (`fa4d7a25.jpg`, `7f48c3c2.jpg`) */}
                            <div
                              className={`w-full h-5 sm:h-6 px-2 flex items-center justify-between ${topTabClass}`}
                            >
                              <span className="flex-1 h-[1.5px] bg-black/15 mr-2" />
                              <CodenamesCardAgentSilhouetteSVG className="w-4 h-4 sm:w-5 sm:h-5 opacity-80 shrink-0" />
                            </div>

                            {/* Bottom Pure White Word Panel */}
                            <div
                              className={`flex-1 w-full px-1.5 py-1.5 sm:py-2 flex items-center justify-center ${wordPlateClass}`}
                            >
                              <span
                                className={`font-black text-center break-words w-full ${fontSizeClass}`}
                              >
                                {card.word}
                              </span>
                            </div>
                          </div>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (Desktop): Red Operative Circle, Giant 3D Score & Red Spymaster */}
          <div
            dir="rtl"
            className="hidden lg:flex lg:col-span-2 flex-col justify-between items-center py-2"
          >
            <div className="flex flex-col items-center text-center">
              <button
                type="button"
                onClick={() => setAvatarPickerSlot('redOperative')}
                className="relative group cursor-pointer"
                title="تغییر شخصیت مأمور قرمز"
              >
                <CodenamesSpyAvatarSVG
                  avatarId={redOperativeAvatar}
                  team="red"
                  className="w-20 h-20 drop-shadow-lg group-hover:scale-105 transition"
                />
              </button>
              <span className="mt-1.5 text-xs font-black text-white drop-shadow">
                {redOperativeName}
              </span>
            </div>

            <div className="my-2 text-center">
              <div
                className="text-7xl font-black text-[#F97316] drop-shadow-[0_6px_0_#9A3412] tabular-nums leading-none"
                aria-label="کارت‌های باقی‌مانده تیم قرمز"
              >
                {redRemaining}
              </div>
            </div>

            <div className="flex flex-col items-center text-center">
              <span className="mb-1.5 text-xs font-black text-white drop-shadow">
                {redSpymasterName}
              </span>
              <button
                type="button"
                onClick={() => setAvatarPickerSlot('redSpymaster')}
                className="relative group cursor-pointer"
                title="تغییر شخصیت سرگروه قرمز"
              >
                <CodenamesHalfBodyBustSVG
                  avatarId={redSpymasterAvatar}
                  team="red"
                  className="w-32 h-36 drop-shadow-[0_10px_16px_rgba(0,0,0,0.65)] group-hover:scale-105 transition"
                />
              </button>
            </div>
          </div>
        </div>

        {/* OFFICIAL BOTTOM BAR:
            - Post-game REMATCH button (`9dbe9dac.jpg`, `bb8f3d6e.jpg`) when `winner !== null`
            - Operative Clue Display + End Turn button (`7f48c3c2.jpg`, `a2609e8b.jpg`) when `activeClue !== null`
            - Spymaster Clue Input + Orange Clear X + Auto-Count Green Badge + Play Submit (`fa4d7a25.jpg`, `475947a8.jpg`) */}
        <div className="mt-4 max-w-3xl mx-auto">
          {winner ? (
            <div className="flex justify-center">
              <button
                type="button"
                data-testid="rematch-btn"
                onClick={() => {
                  if (settings.soundEnabled) playClick();
                  initBoard(
                    generateRandom4DigitSeed(),
                    gridSize,
                    startingTeamOption,
                    true
                  );
                }}
                className={`px-16 py-4 rounded-2xl text-white font-black text-2xl tracking-wide border-[3px] border-white shadow-2xl hover:scale-103 active:translate-y-0.5 transition cursor-pointer ${
                  winner === 'red'
                    ? 'bg-gradient-to-b from-[#FF7B54] to-[#E0431B] shadow-[0_6px_0_#8C2309]'
                    : 'bg-gradient-to-b from-[#22C1F5] to-[#0088CC] shadow-[0_6px_0_#005280]'
                }`}
              >
                بازی مجدد
              </button>
            </div>
          ) : activeClue ? (
            <div
              className={`relative flex items-center justify-between text-slate-950 rounded-full px-6 py-2.5 border-[3px] border-white shadow-[0_6px_20px_rgba(0,0,0,0.45)] ${
                currentTurn === 'red'
                  ? 'bg-gradient-to-r from-[#FCE6E0] via-[#FFF5F2] to-[#F7CEC4]'
                  : 'bg-gradient-to-r from-[#D8EEF9] via-[#F0F8FF] to-[#C2E5F8]'
              }`}
            >
              <div className="flex-1 flex flex-wrap items-center justify-center gap-3">
                <span className="text-xl sm:text-3xl font-black tracking-wide text-slate-950">
                  {activeClue.word}
                </span>
                <span
                  className={`text-xl sm:text-3xl font-black ${
                    activeClue.team === 'red' ? 'text-[#DC2626]' : 'text-[#0284C7]'
                  }`}
                >
                  {activeClue.countLabel}
                </span>
                <span
                  data-testid="extra-guess-status-badge"
                  className={`px-3 py-1 rounded-full text-xs sm:text-sm font-black border ${
                    guessesMadeInTurn >= (Number(activeClue.countLabel) || 1)
                      ? 'bg-emerald-600 text-white border-emerald-300'
                      : 'bg-amber-100 text-amber-900 border-amber-400'
                  }`}
                >
                  {guessesMadeInTurn >= (Number(activeClue.countLabel) || 1)
                    ? 'فرصت ۱ حدس اضافه!'
                    : `حدس ${guessesMadeInTurn} از ${activeClue.countLabel} (+۱ حدس اضافه)`}
                </span>
              </div>

              <button
                type="button"
                data-testid="end-turn-btn"
                onClick={() => {
                  if (winner) return;
                  if (settings.soundEnabled) playClick();
                  switchTurn();
                }}
                title="پایان حدس و تحویل نوبت"
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full border-[3px] border-white text-white flex items-center justify-center shadow-lg hover:scale-105 transition cursor-pointer shrink-0 ${
                  currentTurn === 'red'
                    ? 'bg-gradient-to-b from-[#FF8A65] to-[#E0431B]'
                    : 'bg-gradient-to-b from-[#38BDF8] to-[#0284C7]'
                }`}
              >
                <Play className="w-6 h-6 fill-current" />
              </button>
            </div>
          ) : (
            !showPassDeviceCurtain && (
              <form onSubmit={handleRegisterClue} className="relative">
                <div
                  className={`flex items-center gap-2.5 rounded-full p-2 pl-3 border-[3px] shadow-[0_6px_20px_rgba(0,0,0,0.45)] ${
                    currentTurn === 'red'
                      ? 'bg-gradient-to-r from-[#F9D5CD] to-[#F2B5A7] border-[#F8A390]'
                      : 'bg-gradient-to-r from-[#C8E6F7] to-[#9BD1F2] border-[#7CC2EE]'
                  }`}
                >
                  {/* White Input Box with Orange Clear X Button (`fa4d7a25.jpg`, `d4d12a6a.jpg`) */}
                  <div className="flex-1 bg-white rounded-full px-4 py-2 shadow-inner flex items-center gap-2">
                    <input
                      type="text"
                      value={clueWordInput}
                      onChange={(e) => {
                        setClueWordInput(e.target.value);
                      }}
                      placeholder="سرنخ تک‌کلمه‌ای را بنویسید و کارت‌های تیم را انتخاب کنید..."
                      aria-label="سرنخ تک‌کلمه‌ای سرگروه"
                      className="w-full bg-transparent text-sm sm:text-xl font-black text-slate-950 placeholder:text-stone-400 focus:outline-none"
                    />
                    {clueWordInput.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          if (settings.soundEnabled) playClick();
                          setClueWordInput('');
                        }}
                        aria-label="پاک کردن سرنخ"
                        className="w-8 h-8 rounded-full bg-[#F97316] hover:bg-[#EA580C] text-white flex items-center justify-center shrink-0 shadow cursor-pointer"
                      >
                        <X className="w-4 h-4 stroke-[3]" />
                      </button>
                    )}
                  </div>

                  {/* Auto-Count Badge: Grey '?' when 0 cards selected (`475947a8.jpg`), Green Number when >=1 own-team cards selected (`fa4d7a25.jpg`) */}
                  <div
                    data-testid="clue-selected-count-badge"
                    title="تعداد کارت‌های انتخاب‌شده"
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full border-[3px] border-white font-black text-xl sm:text-2xl flex items-center justify-center shadow-md shrink-0 ${
                      selectedCount > 0
                        ? 'bg-gradient-to-b from-[#A3E635] to-[#65A30D] text-white'
                        : 'bg-gradient-to-b from-[#9CA3AF] to-[#6B7280] text-white'
                    }`}
                  >
                    {selectedCount > 0 ? selectedCount : '?'}
                  </div>

                  {/* Play Submit Button: Active Blue/Red only when both clueWordInput and selectedCount > 0 (`5a7023de.jpg`, `475947a8.jpg`) */}
                  <button
                    type="submit"
                    data-testid="submit-clue-btn"
                    title="ارسال سرنخ"
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full border-[3px] border-white text-white flex items-center justify-center shadow-md transition cursor-pointer shrink-0 ${
                      clueWordInput.trim().length > 0 && selectedCount > 0
                        ? currentTurn === 'red'
                          ? 'bg-gradient-to-b from-[#FF8A65] to-[#E0431B] hover:scale-105'
                          : 'bg-gradient-to-b from-[#38BDF8] to-[#0284C7] hover:scale-105'
                        : 'bg-gradient-to-b from-[#9CA3AF] to-[#6B7280]'
                    }`}
                  >
                    <Play className="w-6 h-6 fill-current" />
                  </button>
                </div>
              </form>
            )
          )}

          {/* Compact Utility Strip underneath Speech Bubble */}
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setPeekRevealedWords(!peekRevealedWords)}
              className={`py-1.5 px-3.5 rounded-full text-xs font-black border flex items-center gap-1.5 transition cursor-pointer ${
                peekRevealedWords
                  ? 'bg-sky-400 text-slate-950 border-white'
                  : 'bg-black/40 hover:bg-black/55 text-white border-white/20'
              }`}
            >
              <span>
                {peekRevealedWords
                  ? 'نمایش تصویر مأموران'
                  : 'مشاهده کلمات زیر کارت‌های باز'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (settings.soundEnabled) playClick();
                initBoard(
                  generateRandom4DigitSeed(),
                  gridSize,
                  startingTeamOption,
                  true
                );
              }}
              className="py-1.5 px-3.5 rounded-full text-xs font-black border bg-black/40 hover:bg-black/55 text-white border-white/20 flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>دست جدید</span>
            </button>

            <button
              type="button"
              onClick={handleSpymasterFoul}
              className="py-1.5 px-3.5 rounded-full text-xs font-black bg-red-950/70 hover:bg-red-900 text-red-200 border border-red-400/35 flex items-center gap-1 cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>خطای سرگروه</span>
            </button>

            <button
              type="button"
              data-testid="arena-timer-picker-btn"
              onClick={() => {
                if (settings.soundEnabled) playClick();
                setSetupSubPicker('timer');
              }}
              className={`py-1.5 px-3.5 rounded-full text-xs font-black border flex items-center gap-1 cursor-pointer ${
                timerEnabled
                  ? 'bg-amber-400 text-slate-950 border-white'
                  : 'bg-black/40 text-stone-300 border-white/20'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              <span>
                {timerEnabled
                  ? `زمان: ${timerDurationSeconds} ثانیه`
                  : 'انتخاب زمان'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleOpenWords}
              className="py-1.5 px-3.5 rounded-full text-xs font-black bg-black/40 hover:bg-black/55 text-amber-200 border border-white/20 flex items-center gap-1 cursor-pointer"
            >
              <span>بانک کلمات</span>
            </button>
          </div>
        </div>
      </div>

      {/* Single-Word Clue Validation Modal (`8bd27d46.jpg`) */}
      {clueModalError && (
        <div
          className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
          onClick={() => setClueModalError(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-gradient-to-b from-[#0E3A5A] to-[#08243B] border-[3px] border-[#38BDF8]/70 p-6 text-center shadow-[0_20px_50px_rgba(0,0,0,0.85)] space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-base sm:text-xl font-black text-white leading-relaxed">
              {clueModalError}
            </p>
            <button
              type="button"
              data-testid="clue-error-got-it-btn"
              onClick={() => {
                if (settings.soundEnabled) playClick();
                setClueModalError(null);
              }}
              className="px-12 py-3.5 rounded-full bg-gradient-to-b from-[#FF6B35] to-[#D94315] hover:from-[#FF7F50] hover:to-[#E84D1C] text-white font-black text-lg border-[3px] border-white shadow-[0_5px_0_#7C2308] cursor-pointer"
            >
              متوجه شدم
            </button>
          </div>
        </div>
      )}

      {/* Clue History Modal (`fa4d7a25.jpg` Hanging Bookmark) */}
      {showClueHistoryModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setShowClueHistoryModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-slate-900 border-2 border-white/25 p-5 text-white shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <div className="flex items-center gap-2 font-black text-base text-amber-300">
                <History className="w-5 h-5" />
                <span>تاریخچه سرنخ‌های این دست</span>
              </div>
              <button
                type="button"
                onClick={() => setShowClueHistoryModal(false)}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {clueLog.length === 0 ? (
              <p className="text-xs text-stone-400 text-center py-6">
                هنوز سرنخی در این دست ثبت نشده است.
              </p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {clueLog.map((item) => (
                  <div
                    key={item.id}
                    className={`px-3.5 py-2.5 rounded-2xl border flex items-center justify-between text-xs font-black ${
                      item.team === 'red'
                        ? 'bg-red-950/60 border-red-400/50 text-red-100'
                        : 'bg-sky-950/60 border-sky-400/50 text-sky-100'
                    }`}
                  >
                    <span>
                      {item.team === 'red' ? redSpymasterName : blueSpymasterName}: «{item.word}»
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-black/40 text-amber-300">
                      عدد: {item.countLabel}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Timer Selection Modal inside Arena */}
      {setupSubPicker === 'timer' && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex flex-col items-center justify-center p-4 space-y-3"
          onClick={() => setSetupSubPicker('none')}
        >
          <div
            className="w-full max-w-md space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            {(
              [
                { enabled: false, seconds: 90, badge: '∞', label: 'بدون محدودیت زمان' },
                { enabled: true, seconds: 60, badge: '۶۰', label: '۶۰ ثانیه (۱ دقیقه)' },
                { enabled: true, seconds: 90, badge: '۹۰', label: '۹۰ ثانیه (۱.۵ دقیقه)' },
                { enabled: true, seconds: 120, badge: '۱۲۰', label: '۱۲۰ ثانیه (۲ دقیقه)' },
                { enabled: true, seconds: 180, badge: '۱۸۰', label: '۱۸۰ ثانیه (۳ دقیقه)' },
              ] as const
            ).map((opt) => {
              const isSelected =
                (!opt.enabled && !timerEnabled) ||
                (opt.enabled &&
                  timerEnabled &&
                  (settings.codenamesTimerSeconds || 90) === opt.seconds);
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => {
                    if (settings.soundEnabled) playClick();
                    setTimerEnabled(opt.enabled);
                    setTimerDurationSeconds(opt.seconds);
                    setTimerResetKey((k) => k + 1);
                    setTimerRunning(opt.enabled && !showPassDeviceCurtain && !winner);
                    onUpdateSettings({
                      ...settings,
                      codenamesTimerEnabled: opt.enabled,
                      codenamesTimerSeconds: opt.seconds,
                    });
                    setSetupSubPicker('none');
                  }}
                  className={`w-full h-16 rounded-2xl border-2 border-white shadow-2xl flex items-center overflow-hidden transition transform hover:scale-102 cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-b from-[#F7E3C6] to-[#E6C59A] ring-4 ring-amber-300'
                      : 'bg-gradient-to-b from-[#E5B879] to-[#C89654]'
                  }`}
                >
                  <div className="w-24 h-full bg-white flex items-center justify-center border-l border-stone-300 shrink-0">
                    <span
                      className={`w-11 h-11 rounded-xl text-white font-black text-base flex items-center justify-center shadow ${
                        opt.enabled ? 'bg-amber-600' : 'bg-slate-600'
                      }`}
                    >
                      {opt.badge}
                    </span>
                  </div>
                  <div className="flex-1 text-center font-black text-base sm:text-lg text-slate-950 px-3">
                    {opt.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* White-Background Square Character Picker Modal (`6f4bd962.jpg`) */}
      {renderAvatarGalleryModal()}
    </div>
  );
};
