import React, { useState, useMemo } from 'react';
import {
  Check,
  RotateCcw,
  AlertTriangle,
  Pause,
  Play,
  Plus,
  Minus,
  Users,
  EyeOff,
  ArrowRight,
  Settings,
  AlertCircle,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppSettings, Player, WordCategory } from '../types';
import { buildDowrCircularSeating, pickNonRepeatingWord } from '../utils/gameLogic';
import { DowrBombSVG } from './SvgArtworks';
import { SmartTimer } from './SmartTimer';
import { PlayersManager } from './PlayersManager';
import { SoundEngine } from '../utils/soundEngine';

interface DowrGameViewProps {
  players: Player[];
  onChangePlayers: (updated: Player[]) => void;
  categories: WordCategory[];
  usedWordsHistory: string[];
  onUpdateUsedHistory: (history: string[]) => void;
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onOpenWordsSettings: () => void;
  onOpenTutorial?: () => void;
  onExitToHub: () => void;
}

type DowrPhase = 'setup' | 'playing' | 'exploded';

export const DowrGameView: React.FC<DowrGameViewProps> = ({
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
  const [phase, setPhase] = useState<DowrPhase>('setup');
  const [showPlayersModal, setShowPlayersModal] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const activePlayers = useMemo(() => players.filter((p) => p.isActive), [players]);
  const { teams, circularSeats } = useMemo(
    () => buildDowrCircularSeating(activePlayers),
    [activePlayers]
  );

  // Active Gameplay State
  const [currentSeatIdx, setCurrentSeatIdx] = useState(0);
  const [currentWord, setCurrentWord] = useState('');
  const [timerRunning, setTimerRunning] = useState(false);
  const [roundDuration, setRoundDuration] = useState(settings.dowrTimerSeconds);
  const [remainingSeconds, setRemainingSeconds] = useState(settings.dowrTimerSeconds);
  const [teamScores, setTeamScores] = useState<Record<string, number>>({});
  const [penaltyCooldown, setPenaltyCooldown] = useState(0);
  const [lastCheatNotice, setLastCheatNotice] = useState('');

  const dowrCategories = categories.filter((c) => c.gameType === 'dowr' && c.enabled);
  const activeSeat = circularSeats[currentSeatIdx % circularSeats.length] || circularSeats[0];

  const grabNextDowrWord = () => {
    const picked = pickNonRepeatingWord(
      dowrCategories.length > 0 ? dowrCategories : categories,
      usedWordsHistory
    );
    onUpdateUsedHistory(picked.updatedHistory);
    setCurrentWord(picked.word);
  };

  const handleStartDowrRound = () => {
    SoundEngine.playSuccess();
    const actualDuration = settings.dowrHiddenTimer
      ? Math.floor(60 + Math.random() * 60) // Random 60-120s for hidden bomb mode
      : settings.dowrTimerSeconds;

    setRoundDuration(actualDuration);
    setRemainingSeconds(actualDuration);
    grabNextDowrWord();
    setLastCheatNotice('');
    setPenaltyCooldown(0);
    setPhase('playing');
    setTimerRunning(true);
  };

  // Correct guess! Immediately change word & pass phone to next player in circle (or score point in Dowr Plus)
  const handleCorrectAndPass = () => {
    if (!timerRunning || penaltyCooldown > 0) return;
    SoundEngine.playSuccess();

    if (settings.dowrMode === 'dowr_plus') {
      // Score +1 for active seat's team
      setTeamScores((prev) => ({
        ...prev,
        [activeSeat.teamId]: (prev[activeSeat.teamId] || 0) + 1,
      }));
      grabNextDowrWord();
    } else {
      // Classic Bomb: pass phone to neighbor (opponent team!)
      setCurrentSeatIdx((prev) => (prev + 1) % circularSeats.length);
      grabNextDowrWord();
    }
    setLastCheatNotice('');
  };

  const handleSwapWordWithPenalty = () => {
    if (!timerRunning) return;
    SoundEngine.playClick();
    grabNextDowrWord();
    if (settings.dowrMode === 'dowr_plus') {
      setTeamScores((prev) => ({
        ...prev,
        [activeSeat.teamId]: Math.max(0, (prev[activeSeat.teamId] || 0) - 1),
      }));
    }
  };

  const handleCheatReported = () => {
    if (!timerRunning) return;
    SoundEngine.playPenalty();
    grabNextDowrWord();
    setLastCheatNotice(
      `خطای تقلب برای «${activeSeat.playerName}» (${activeSeat.teamName}) ثبت شد و کلمه تغییر کرد!`
    );
    if (settings.dowrMode === 'dowr_plus') {
      setTeamScores((prev) => ({
        ...prev,
        [activeSeat.teamId]: Math.max(0, (prev[activeSeat.teamId] || 0) - 1),
      }));
    }
  };

  const handleBombExplosion = () => {
    setTimerRunning(false);
    SoundEngine.playAlarmExplosion();
    if (settings.dowrMode === 'classic_bomb') {
      // All OTHER teams get +1 point when the bomb explodes in activeSeat's hands!
      setTeamScores((prev) => {
        const next = { ...prev };
        teams.forEach((t) => {
          if (t.id !== activeSeat.teamId) {
            next[t.id] = (next[t.id] || 0) + 1;
          }
        });
        return next;
      });
    }
    setPhase('exploded');
  };

  const isUrgent = remainingSeconds > 0 && remainingSeconds <= 15;

  return (
    <div className="max-w-3xl mx-auto py-4 px-4 pb-24">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-4 gap-2">
        <button
          type="button"
          onClick={() => {
            SoundEngine.playClick();
            if (phase === 'playing') {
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
          <div className="hidden sm:block text-xs font-bold text-red-600 dark:text-[#D4AF37]">
            {settings.dowrMode === 'classic_bomb'
              ? 'دُور کلاسیک (بمب زمان‌دار)'
              : 'دُور پلاس (رکوردزنی تیمی)'}
          </div>

          <button
            type="button"
            data-testid="dowr-sound-toggle-btn"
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
                ? 'bg-white/90 dark:bg-[#16161D] border-red-500/40 dark:border-[#D4AF37]/40 text-red-600 dark:text-[#D4AF37]'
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

      {/* PHASE 1: SETUP & INTERACTIVE CIRCULAR SEATING SVG DIAGRAM */}
      {phase === 'setup' && (
        <div className="flex flex-col items-center">
          <DowrBombSVG className="w-28 h-28 mb-2" />
          <h1 className="text-3xl sm:text-4xl font-bold text-center">
            بازی دُور (کلاسیک و پلاس)
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1 mb-6 text-center">
            رقابت کلامیِ پرسرعت با چرخش گوشی، چیدمان دایره‌ای یک‌درمیان و بمب زمان‌دار
          </p>

          {/* 1. Mode Selection (Classic Bomb vs Dowr Plus) */}
          <div className="w-full rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/40 p-5 mb-5">
            <h2 className="text-base sm:text-lg font-bold mb-3">۱. انتخاب حالت بازی دُور</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  SoundEngine.playClick();
                  onUpdateSettings({ dowrMode: 'classic_bomb' });
                }}
                className={`p-4 rounded-2xl border text-right transition cursor-pointer ${
                  settings.dowrMode === 'classic_bomb'
                    ? 'bg-red-600 text-white border-red-700 shadow-md'
                    : 'bg-white dark:bg-[#22222C] border-stone-200 dark:border-stone-700'
                }`}
              >
                <div className="text-base font-bold mb-1">
                  دُور کلاسیک (دست‌به‌دست / بمب زمان‌دار)
                </div>
                <p className="text-xs opacity-90 leading-relaxed">
                  به محض اینکه هم‌تیمی روبه‌رویی کلمه را گفت، گوشی را به نفر بغل‌دستی (تیم رقیب) بدهید! تیمی که بمب در دستش منفجر شود دور را می‌بازد.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  SoundEngine.playClick();
                  onUpdateSettings({ dowrMode: 'dowr_plus' });
                }}
                className={`p-4 rounded-2xl border text-right transition cursor-pointer ${
                  settings.dowrMode === 'dowr_plus'
                    ? 'bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black border-[#115738] shadow-md'
                    : 'bg-white dark:bg-[#22222C] border-stone-200 dark:border-stone-700'
                }`}
              >
                <div className="text-base font-bold mb-1">
                  دُور پلاس (تیمی / رکوردزنی ۶۰ ثانیه‌ای)
                </div>
                <p className="text-xs opacity-90 leading-relaxed">
                  در هر نوبت گوشی به مدت زمان مشخص فقط در اختیار یک تیم است تا بیشترین تعداد کلمه را توضیح داده و امتیاز جمع کنند.
                </p>
              </button>
            </div>
          </div>

          {/* 2. Interactive Circular Table SVG Seating Chart */}
          <div className="w-full rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/40 p-5 sm:p-6 mb-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold">
                  ۲. نقشه چیدمان دایره‌ای بازیکنان (یک‌درمیان)
                </h2>
                <p className="text-xs text-stone-600 dark:text-stone-400">
                  هم‌تیمی شما دقیقاً روبه‌روی شما نشسته و افراد چپ و راست شما رقبایتان هستند!
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  SoundEngine.playClick();
                  setShowPlayersModal(true);
                }}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>ویرایش بازیکنان ({circularSeats.length} نفر)</span>
              </button>
            </div>

            {/* SVG Circular Table Diagram */}
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="w-64 h-64 sm:w-72 sm:h-72 relative shrink-0 mx-auto">
                <svg viewBox="0 0 280 280" className="w-full h-full">
                  {/* Center Round Table */}
                  <circle
                    cx="140"
                    cy="140"
                    r="66"
                    fill="#115738"
                    stroke="#D4AF37"
                    strokeWidth="4"
                  />
                  <text
                    x="140"
                    y="136"
                    textAnchor="middle"
                    fill="#FCE79C"
                    fontSize="14"
                    fontWeight="bold"
                  >
                    میز بازی دُور
                  </text>
                  <text
                    x="140"
                    y="154"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="10"
                    opacity="0.8"
                  >
                    چرخش ساعتگرد
                  </text>

                  {/* Lines connecting opposite teammates across the table */}
                  {circularSeats.slice(0, circularSeats.length / 2).map((seat, idx) => {
                    const total = circularSeats.length;
                    const angle1 = (idx / total) * 2 * Math.PI - Math.PI / 2;
                    const angle2 = ((idx + total / 2) / total) * 2 * Math.PI - Math.PI / 2;
                    const r = 106;
                    const x1 = 140 + r * Math.cos(angle1);
                    const y1 = 140 + r * Math.sin(angle1);
                    const x2 = 140 + r * Math.cos(angle2);
                    const y2 = 140 + r * Math.sin(angle2);
                    return (
                      <line
                        key={`line_${seat.teamId}`}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={seat.colorHex}
                        strokeWidth="2"
                        strokeDasharray="4 4"
                        opacity="0.6"
                      />
                    );
                  })}

                  {/* Player Seats around the circle */}
                  {circularSeats.map((seat, idx) => {
                    const total = circularSeats.length;
                    const angle = (idx / total) * 2 * Math.PI - Math.PI / 2;
                    const r = 108;
                    const x = 140 + r * Math.cos(angle);
                    const y = 140 + r * Math.sin(angle);
                    return (
                      <g key={seat.seatIndex} transform={`translate(${x}, ${y})`}>
                        <circle
                          cx="0"
                          cy="0"
                          r="22"
                          fill={seat.colorHex}
                          stroke="#FFFFFF"
                          strokeWidth="2.5"
                        />
                        <text
                          x="0"
                          y="4"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="9.5"
                          fontWeight="bold"
                        >
                          {seat.playerName.slice(0, 7)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Team Legend List */}
              <div className="flex-1 w-full space-y-2.5">
                {teams.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-2xl bg-white dark:bg-[#22222C] border border-stone-200 dark:border-stone-700 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-4 h-4 rounded-full shrink-0"
                        style={{ backgroundColor: t.colorHex }}
                      />
                      <div>
                        <div className="text-xs font-bold">{t.name}</div>
                        <div className="text-xs text-stone-500 dark:text-stone-400">
                          {t.player1Name} ⇄ {t.player2Name} (روبه‌روی هم)
                        </div>
                      </div>
                    </div>
                    <span className="text-sm font-black tabular-nums">
                      {teamScores[t.id] || 0} امتیاز
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Timer & Hidden Bomb Mode Settings */}
          <div className="w-full rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/40 p-5 mb-6">
            <h2 className="text-base sm:text-lg font-bold mb-3">۳. تنظیمات زمان و تایمر بمب (دقیقه و ثانیه)</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#22222C] border border-stone-200 dark:border-stone-700 flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-bold">زمان هر دور:</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playClick();
                        onUpdateSettings({
                          dowrTimerSeconds: Math.min(300, settings.dowrTimerSeconds + 30),
                        });
                      }}
                      aria-label="افزایش زمان دور"
                      className="w-10 h-10 rounded-xl bg-[#F2EFF7] dark:bg-[#16161D] border border-stone-300 dark:border-stone-700 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <span className="text-sm sm:text-base font-black tabular-nums text-[#115738] dark:text-[#D4AF37]">
                      {settings.dowrTimerSeconds % 60 === 0
                        ? `${settings.dowrTimerSeconds / 60} دقیقه`
                        : `${Math.floor(settings.dowrTimerSeconds / 60)} دقیقه و ${settings.dowrTimerSeconds % 60} ثانیه`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playClick();
                        onUpdateSettings({
                          dowrTimerSeconds: Math.max(30, settings.dowrTimerSeconds - 30),
                        });
                      }}
                      aria-label="کاهش زمان دور"
                      className="w-10 h-10 rounded-xl bg-[#F2EFF7] dark:bg-[#16161D] border border-stone-300 dark:border-stone-700 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    SoundEngine.playClick();
                    onUpdateSettings({ dowrHiddenTimer: !settings.dowrHiddenTimer });
                  }}
                  className="p-3.5 rounded-2xl bg-white dark:bg-[#22222C] border border-stone-200 dark:border-stone-700 flex items-center justify-between text-xs font-bold cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <EyeOff className="w-4 h-4 text-red-600" />
                    <span>حالت تایمر مخفی/تصادفی (اوج هیجان بمب!)</span>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center ${
                      settings.dowrHiddenTimer
                        ? 'bg-red-600 text-white'
                        : 'border border-stone-400'
                    }`}
                  >
                    {settings.dowrHiddenTimer && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              </div>

              {/* Quick Minute Presets */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-stone-200/70 dark:border-stone-800">
                <span className="text-xs font-bold text-stone-500">انتخاب سریع دقیقه:</span>
                {[
                  { sec: 60, label: '۱ دقیقه' },
                  { sec: 90, label: '۱.۵ دقیقه' },
                  { sec: 120, label: '۲ دقیقه' },
                  { sec: 180, label: '۳ دقیقه' },
                  { sec: 240, label: '۴ دقیقه' },
                  { sec: 300, label: '۵ دقیقه' },
                ].map((preset) => (
                  <button
                    key={preset.sec}
                    type="button"
                    onClick={() => {
                      SoundEngine.playClick();
                      onUpdateSettings({ dowrTimerSeconds: preset.sec, dowrHiddenTimer: false });
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                      !settings.dowrHiddenTimer && settings.dowrTimerSeconds === preset.sec
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-white dark:bg-[#22222C] border-stone-300 dark:border-stone-700'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleStartDowrRound}
            className="w-full min-h-[58px] rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-lg shadow-lg cursor-pointer mb-3"
          >
            روشن کردن فتیله بمب و شروع دُور!
          </button>

          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
            {onOpenTutorial && (
              <button
                type="button"
                onClick={() => {
                  SoundEngine.playClick();
                  onOpenTutorial();
                }}
                className="min-h-[48px] rounded-2xl border border-stone-300 dark:border-[#D4AF37]/40 bg-white/70 dark:bg-[#16161D] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>آموزش و قوانین بازی دُور</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenWordsSettings}
              className={`min-h-[48px] rounded-2xl border border-stone-300 dark:border-[#D4AF37]/40 bg-white/70 dark:bg-[#16161D] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer ${
                !onOpenTutorial ? 'sm:col-span-2' : ''
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>شخصی‌سازی بانک کلمات بازی دُور</span>
            </button>
          </div>
        </div>
      )}

      {/* PHASE 2: ACTIVE BOMB GAMEPLAY */}
      {phase === 'playing' && (
        <div className="space-y-4">
          <SmartTimer
            initialSeconds={roundDuration}
            isRunning={timerRunning}
            onToggleRun={() => setTimerRunning((r) => !r)}
            onRemainingChange={setRemainingSeconds}
            onTimeUp={handleBombExplosion}
            hiddenNumbers={settings.dowrHiddenTimer}
            urgentThresholdSeconds={15}
            extraTimeOptions={[30]}
            label="فتیله بمب روشن است!"
          />

          {/* Active Speaker & Opposite Partner Banner */}
          <div
            className={`rounded-3xl p-6 text-center border-2 transition ${
              isUrgent
                ? 'bg-red-950/90 border-red-500 text-white animate-pulse-urgent'
                : 'bg-[#F2EFF7] dark:bg-[#16161D] border-[#E2DEC9] dark:border-[#D4AF37]'
            }`}
          >
            <div className="flex items-center justify-center gap-3 mb-3">
              <span
                className="px-3.5 py-1 rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: activeSeat.colorHex }}
              >
                {activeSeat.teamName}
              </span>
            </div>

            <div className="text-sm font-bold opacity-85">
              توضیح‌دهنده: <strong className="text-lg">{activeSeat.playerName}</strong> ⟵ برای هم‌تیمی روبه‌رو:{' '}
              <strong className="text-lg">{activeSeat.partnerName}</strong>
            </div>

            {/* Animated 3D Bomb Centerpiece */}
            <div className="my-3 flex justify-center">
              <DowrBombSVG
                className="w-28 h-28"
                isUrgent={isUrgent}
                isExploded={false}
              />
            </div>

            {/* Secret Word Box (Blurred when Paused to prevent cheating!) */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#0D0D0F] border-2 border-[#115738] dark:border-[#D4AF37] my-4 relative">
              <div className="text-xs text-stone-400 mb-1">
                کلمه را بدون گفتن اجزای آن توضیح دهید:
              </div>
              <div
                className={`text-3xl sm:text-4xl font-black text-[#1A1F1C] dark:text-[#FCE79C] transition ${
                  !timerRunning ? 'blur-lg select-none' : ''
                }`}
              >
                {currentWord}
              </div>
              {!timerRunning && (
                <div className="mt-2 text-xs font-bold text-amber-600">
                  بازی متوقف است (کلمه برای جلوگیری از تقلب تار شد)
                </div>
              )}
            </div>

            {lastCheatNotice && (
              <div className="mb-3 p-2.5 rounded-xl bg-red-600/20 border border-red-500 text-xs font-bold text-red-500 dark:text-red-300">
                {lastCheatNotice}
              </div>
            )}

            {/* Giant Thumb-Friendly Primary Button: Correct! Pass to next player */}
            <button
              type="button"
              disabled={!timerRunning}
              onClick={handleCorrectAndPass}
              className="w-full min-h-[68px] rounded-2xl bg-[#115738] hover:bg-emerald-800 disabled:opacity-40 text-white font-black text-lg sm:text-xl flex items-center justify-center gap-3 shadow-xl active:scale-[0.98] transition cursor-pointer mb-3"
            >
              <Check className="w-7 h-7 stroke-[3]" />
              <span>
                {settings.dowrMode === 'classic_bomb'
                  ? 'درست گفت! (بده به نفر بغل‌دستی)'
                  : 'درست گفت! (کلمه بعدی +۱ امتیاز)'}
              </span>
            </button>

            {/* Secondary Controls: Swap Word, Cheat Alert, Pause */}
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                disabled={!timerRunning}
                onClick={handleSwapWordWithPenalty}
                className="min-h-[48px] px-3 rounded-xl bg-white dark:bg-[#23232C] border border-stone-300 dark:border-stone-700 font-bold text-xs flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>تعویض کلمه</span>
              </button>

              <button
                type="button"
                disabled={!timerRunning}
                onClick={handleCheatReported}
                className="min-h-[48px] px-3 rounded-xl bg-red-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>تقلب کرد! (لو داد)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  SoundEngine.playClick();
                  setTimerRunning((r) => !r);
                }}
                className="min-h-[48px] px-3 rounded-xl bg-amber-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{timerRunning ? 'توقف و تار کردن' : 'ادامه بازی'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PHASE 3: BOMB EXPLODED / ROUND OVER */}
      {phase === 'exploded' && (
        <div className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border-2 border-red-600 p-6 text-center shadow-2xl">
          <div className="flex justify-center mb-3">
            <DowrBombSVG className="w-32 h-32" isExploded />
          </div>

          <h2 className="text-3xl font-black text-red-600 dark:text-red-400 mb-2">
            بوووم! بمب منفجر شد!
          </h2>

          {settings.dowrMode === 'classic_bomb' ? (
            <p className="text-base text-stone-700 dark:text-stone-300 mb-6">
              بمب در دست <strong>«{activeSeat.playerName}»</strong> از{' '}
              <strong>{activeSeat.teamName}</strong> روی کلمه «{currentWord}» منفجر شد! سایر تیم‌ها ۱ امتیاز دریافت کردند.
            </p>
          ) : (
            <p className="text-base text-stone-700 dark:text-stone-300 mb-6">
              زمان ۶۰ ثانیه‌ای رکوردزنی <strong>{activeSeat.teamName}</strong> به پایان رسید!
            </p>
          )}

          {/* Teams Scoreboard */}
          <div className="space-y-2.5 mb-6 text-right">
            <div className="text-xs font-bold text-stone-500 mb-1 flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-[#D4AF37]" />
              <span>جدول امتیازات تیم‌ها:</span>
            </div>
            {teams.map((t) => (
              <div
                key={t.id}
                className="p-3.5 rounded-2xl bg-white dark:bg-[#22222C] border border-stone-200 dark:border-stone-700 flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: t.colorHex }}
                  />
                  <span className="font-bold text-sm">
                    {t.name} ({t.player1Name} و {t.player2Name})
                  </span>
                </div>
                <span className="text-lg font-black tabular-nums text-[#115738] dark:text-[#D4AF37]">
                  {teamScores[t.id] || 0} امتیاز
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => {
                setCurrentSeatIdx((prev) => (prev + 1) % circularSeats.length);
                handleStartDowrRound();
              }}
              className="flex-1 min-h-[54px] rounded-2xl bg-red-600 text-white font-bold text-base cursor-pointer"
            >
              شروع دور بعدی (نفر بعدی: {circularSeats[(currentSeatIdx + 1) % circularSeats.length]?.playerName})
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="min-h-[54px] px-6 rounded-2xl bg-stone-200 dark:bg-stone-800 font-bold text-sm cursor-pointer"
            >
              تنظیمات و چیدمان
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

      {/* Exit Guard Modal */}
      {showExitConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-3xl bg-[#F6F4EC] dark:bg-[#16161D] border-2 border-[#115738] dark:border-[#D4AF37] p-6 text-center">
            <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
            <h3 className="text-lg font-bold mb-2">توقف بازی دُور؟</h3>
            <p className="text-xs text-stone-600 dark:text-stone-400 mb-5">
              بمب زمان‌دار در حال کار است. آیا می‌خواهید از این دور خارج شوید؟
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
