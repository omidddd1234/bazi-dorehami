import React, { useCallback, useEffect, useState } from 'react';
import {
  Home,
  Users,
  BookOpen,
  FileText,
  Settings,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ActiveGame,
  ActiveTab,
  AppSettings,
  GameFilterType,
  Player,
  ThemeMode,
  WordCategory,
} from './types';
import {
  INITIAL_CODENAMES_CATEGORIES,
  INITIAL_DOWR_CATEGORIES,
  INITIAL_PANTOMIME_CATEGORIES,
  INITIAL_SPY_CATEGORIES,
} from './data/wordsDatabase';
import {
  CodenamesCrestSVG,
  DowrBombSVG,
  PantomimeCrestSVG,
  SpyPartyCrestSVG,
} from './components/SvgArtworks';
import { PWAInstallButton, OfflineIndicator } from './components/PWAInstallButton';
import { PlayersManager } from './components/PlayersManager';
import { WordsBankManager } from './components/WordsBankManager';
import { TutorialsHub } from './components/TutorialsHub';
import { SettingsView } from './components/SettingsView';
import { SpyGameView } from './components/SpyGameView';
import { PantomimeGameView } from './components/PantomimeGameView';
import { DowrGameView } from './components/DowrGameView';
import { CodenamesGameView } from './components/CodenamesGameView';
import { LogoMotionSplash } from './components/LogoMotionSplash';
import { SoundEngine } from './utils/soundEngine';
import { assetUrl } from './utils/assetPath';

const STORAGE_KEYS = {
  PLAYERS: 'bazi_dorehami_players_v1',
  CATEGORIES: 'bazi_dorehami_categories_v4',
  SETTINGS: 'bazi_dorehami_settings_v1',
  USED_WORDS: 'bazi_dorehami_used_words_v1',
};

const DEFAULT_PLAYERS: Player[] = [
  { id: 'p_1', name: 'علی', isActive: true, avatarId: 0 },
  { id: 'p_2', name: 'سارا', isActive: true, avatarId: 1 },
  { id: 'p_3', name: 'محمد', isActive: true, avatarId: 2 },
  { id: 'p_4', name: 'نگار', isActive: true, avatarId: 3 },
];

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  soundEnabled: true,
  vibrationEnabled: true,
  wakeLockEnabled: true,
  spyCountMode: 'manual',
  spyManualCount: 1,
  spyDiscussionMinutes: 5,
  spyRounds: 5,
  spyMode: 'classic',
  spyScenarioId: 'classic',
  spyEnabledRoles: ['citizen_normal', 'spy_normal'],
  pantomimeRounds: 3,
  pantomimeTurnMinutes: 2,
  pantomimeTimeMode: 'auto',
  pantomimeManualSeconds: 105,
  pantomimeSaveTimeBonus: true,
  pantomimeMode: 'classic',
  dowrMode: 'classic_bomb',
  dowrTimerSeconds: 120,
  dowrHiddenTimer: false,
  dowrPenaltySeconds: 3,
  codenamesMode: 'single_phone',
  codenamesTimerEnabled: false,
  codenamesTimerSeconds: 90,
  codenamesColorblindMode: false,
  codenamesDuetTurns: 9,
};

const DEFAULT_CATEGORIES: WordCategory[] = [
  ...INITIAL_SPY_CATEGORIES,
  ...INITIAL_PANTOMIME_CATEGORIES,
  ...INITIAL_DOWR_CATEGORIES,
  ...INITIAL_CODENAMES_CATEGORIES,
];

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') !== '1';
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>('hub');
  const [activeGame, setActiveGame] = useState<ActiveGame>('none');
  const [wordBankGameFilter, setWordBankGameFilter] = useState<GameFilterType>('spy');
  const [returnToGameAfterSubView, setReturnToGameAfterSubView] = useState<ActiveGame>('none');

  // Persistent States initialized from LocalStorage
  const [players, setPlayers] = useState<Player[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PLAYERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 3) return parsed;
      }
    } catch {
      // Fallback
    }
    return DEFAULT_PLAYERS;
  });

  const [categories, setCategories] = useState<WordCategory[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return DEFAULT_CATEGORIES;
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return { ...DEFAULT_SETTINGS, ...parsed };
        }
      }
    } catch {
      // Fallback
    }
    return DEFAULT_SETTINGS;
  });

  const [usedWordsHistory, setUsedWordsHistory] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USED_WORDS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.filter((w): w is string => typeof w === 'string');
      }
    } catch {
      // Fallback
    }
    return [];
  });

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  // Handle ?autostart=1 and PWA manifest shortcuts (?game=spy|pantomime|dowr|codenames) ONCE on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shortcutGame = params.get('game');
    if (params.get('autostart') === '1') {
      setShowSplash(false);
      setActiveGame('spy');
    } else if (
      shortcutGame === 'spy' ||
      shortcutGame === 'pantomime' ||
      shortcutGame === 'dowr' ||
      shortcutGame === 'codenames'
    ) {
      setShowSplash(false);
      setActiveGame(shortcutGame);
    }
  }, []);

  // Sync body state attribute cleanly without re-evaluating URL params
  useEffect(() => {
    document.body.dataset.state = showSplash
      ? 'splash'
      : activeGame === 'none'
        ? 'title'
        : 'playing';
  }, [activeGame, showSplash]);

  // Control background music (music-1.mp3, music-2.mp3 & music-3.mp3):
  // - Do NOT play during LogoMotionSplash (`showSplash === true`)
  // - Play ONLY in app spaces (`activeGame === 'none'`)
  // - Stop immediately when entering any game (`activeGame !== 'none'`)
  useEffect(() => {
    SoundEngine.setAppSpaceMusicActive(!showSplash && activeGame === 'none');
  }, [showSplash, activeGame]);

  // Persist players
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(players));
    } catch {
      // Ignore quota errors
    }
  }, [players]);

  // Persist categories
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    } catch {
      // Ignore
    }
  }, [categories]);

  // Persist settings & sync SoundEngine + Dark Theme class on <html>
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch {
      // Ignore
    }
    SoundEngine.soundEnabled = settings.soundEnabled;
    SoundEngine.vibrationEnabled = settings.vibrationEnabled;

    const root = document.documentElement;
    const applyDark =
      settings.theme === 'dark' ||
      (settings.theme === 'system' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);

    if (applyDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings]);

  // Persist usedWordsHistory
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.USED_WORDS, JSON.stringify(usedWordsHistory));
    } catch {
      // Ignore
    }
  }, [usedWordsHistory]);

  const updateSettings = (partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const handleResetAllData = () => {
    SoundEngine.playClick();
    try {
      localStorage.removeItem(STORAGE_KEYS.PLAYERS);
      localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
      localStorage.removeItem(STORAGE_KEYS.SETTINGS);
      localStorage.removeItem(STORAGE_KEYS.USED_WORDS);
    } catch {
      // Ignore restricted storage errors
    }
    setPlayers(DEFAULT_PLAYERS);
    setCategories(DEFAULT_CATEGORIES);
    setSettings(DEFAULT_SETTINGS);
    setUsedWordsHistory([]);
  };

  const handleEnterGame = (game: ActiveGame) => {
    SoundEngine.playClick();
    setActiveGame(game);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F6F4EC] text-[#1A1F1C] dark:bg-[#0D0D0F] dark:text-[#F5F2EB] transition-colors">
      {showSplash && <LogoMotionSplash onComplete={handleSplashComplete} />}
      <OfflineIndicator />

      {/* 3-Zone Top Navigation Bar Contract */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-4 sm:gap-8 px-4 sm:px-8 safe-pt pb-3.5 bg-[#F6F4EC]/95 dark:bg-[#0D0D0F]/95 border-b border-[#E2DEC9] dark:border-[#D4AF37]/30">
        {/* Zone 1: App Profile Icon + Brand Wordmark */}
        <a
          href="#hub"
          onClick={(e) => {
            e.preventDefault();
            SoundEngine.playClick();
            setActiveGame('none');
            setActiveTab('hub');
          }}
          className="flex items-center gap-2.5 text-xl sm:text-2xl font-bold tracking-tight text-[#115738] dark:text-[#D4AF37] whitespace-nowrap shrink-0"
        >
          <img
            src={assetUrl('assets/app/logo-dorehami.jpg')}
            alt="نمایه بازی دورهمی"
            decoding="async"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl object-cover border border-[#D4AF37]/60 shadow-sm shrink-0"
          />
          <span>بازی دورهمی</span>
        </a>

        {/* Zone 2: 5 clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-bold text-stone-600 dark:text-stone-300">
          {(
            [
              { id: 'hub', label: 'لابی بازی‌ها' },
              { id: 'players', label: 'مدیریت بازیکنان' },
              { id: 'words', label: 'بانک کلمات من' },
              { id: 'tutorials', label: 'آموزش‌ها' },
              { id: 'settings', label: 'تنظیمات' },
            ] as { id: ActiveTab; label: string }[]
          ).map((nav) => (
            <button
              key={nav.id}
              type="button"
              onClick={() => {
                SoundEngine.playClick();
                setActiveGame('none');
                setActiveTab(nav.id);
              }}
              className={`hover:text-[#115738] dark:hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-1 ${
                activeGame === 'none' && activeTab === nav.id
                  ? 'text-[#115738] dark:text-[#D4AF37] border-b-2 border-[#115738] dark:border-[#D4AF37]'
                  : ''
              }`}
            >
              {nav.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Sound Mute/Unmute Toggle + PWA Install */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            data-testid="global-sound-toggle-btn"
            onClick={() => {
              const nextSound = !settings.soundEnabled;
              SoundEngine.soundEnabled = nextSound;
              if (nextSound) SoundEngine.playClick();
              updateSettings({ soundEnabled: nextSound });
            }}
            aria-label={settings.soundEnabled ? 'بستن صدای بازی' : 'باز کردن صدای بازی'}
            title={settings.soundEnabled ? 'صدا فعال است (برای قطع صدا بزنید)' : 'صدا قطع است (برای وصل صدا بزنید)'}
            className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              settings.soundEnabled
                ? 'bg-[#115738]/10 dark:bg-[#D4AF37]/15 border-[#115738]/40 dark:border-[#D4AF37]/45 text-[#115738] dark:text-[#D4AF37]'
                : 'bg-stone-200/80 dark:bg-stone-800/80 border-stone-300 dark:border-stone-700 text-stone-500 dark:text-stone-400'
            }`}
          >
            {settings.soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">
              {settings.soundEnabled ? 'صدا: روشن' : 'صدا: خاموش'}
            </span>
          </button>
          <PWAInstallButton />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 safe-main-pb overflow-x-clip touch-pan-y">
        {activeGame === 'spy' ? (
          <SpyGameView
            players={players}
            onChangePlayers={setPlayers}
            categories={categories}
            usedWordsHistory={usedWordsHistory}
            onUpdateUsedHistory={setUsedWordsHistory}
            settings={settings}
            onUpdateSettings={updateSettings}
            onOpenWordsSettings={() => {
              setReturnToGameAfterSubView('spy');
              setWordBankGameFilter('spy');
              setActiveGame('none');
              setActiveTab('words');
            }}
            onOpenTutorial={() => {
              setReturnToGameAfterSubView('spy');
              setWordBankGameFilter('spy');
              setActiveGame('none');
              setActiveTab('tutorials');
            }}
            onExitToHub={() => setActiveGame('none')}
          />
        ) : activeGame === 'pantomime' ? (
          <PantomimeGameView
            players={players}
            categories={categories}
            usedWordsHistory={usedWordsHistory}
            onUpdateUsedHistory={setUsedWordsHistory}
            settings={settings}
            onUpdateSettings={updateSettings}
            onOpenWordsSettings={() => {
              setReturnToGameAfterSubView('pantomime');
              setWordBankGameFilter('pantomime');
              setActiveGame('none');
              setActiveTab('words');
            }}
            onOpenTutorial={() => {
              setReturnToGameAfterSubView('pantomime');
              setWordBankGameFilter('pantomime');
              setActiveGame('none');
              setActiveTab('tutorials');
            }}
            onExitToHub={() => setActiveGame('none')}
          />
        ) : activeGame === 'dowr' ? (
          <DowrGameView
            players={players}
            onChangePlayers={setPlayers}
            categories={categories}
            usedWordsHistory={usedWordsHistory}
            onUpdateUsedHistory={setUsedWordsHistory}
            settings={settings}
            onUpdateSettings={updateSettings}
            onOpenWordsSettings={() => {
              setReturnToGameAfterSubView('dowr');
              setWordBankGameFilter('dowr');
              setActiveGame('none');
              setActiveTab('words');
            }}
            onOpenTutorial={() => {
              setReturnToGameAfterSubView('dowr');
              setWordBankGameFilter('dowr');
              setActiveGame('none');
              setActiveTab('tutorials');
            }}
            onExitToHub={() => setActiveGame('none')}
          />
        ) : activeGame === 'codenames' ? (
          <CodenamesGameView
            categories={categories}
            settings={settings}
            onUpdateSettings={(s) => setSettings(s)}
            usedWordsHistory={usedWordsHistory}
            onRecordUsedWords={(words) =>
              setUsedWordsHistory((prev) => Array.from(new Set([...prev, ...words])).slice(-400))
            }
            onBack={() => setActiveGame('none')}
            onOpenTutorial={() => {
              setReturnToGameAfterSubView('codenames');
              setWordBankGameFilter('codenames');
              setActiveGame('none');
              setActiveTab('tutorials');
            }}
            onOpenWordsModal={() => {
              setReturnToGameAfterSubView('codenames');
              setWordBankGameFilter('codenames');
              setActiveGame('none');
              setActiveTab('words');
            }}
          />
        ) : activeTab === 'players' ? (
          <PlayersManager players={players} onChangePlayers={setPlayers} />
        ) : activeTab === 'words' ? (
          <WordsBankManager
            categories={categories}
            onChangeCategories={setCategories}
            theme={settings.theme}
            onChangeTheme={(theme: ThemeMode) => updateSettings({ theme })}
            initialGameFilter={wordBankGameFilter}
            onBackToGame={
              returnToGameAfterSubView !== 'none'
                ? () => {
                    const target = returnToGameAfterSubView;
                    setReturnToGameAfterSubView('none');
                    setActiveGame(target);
                  }
                : undefined
            }
          />
        ) : activeTab === 'tutorials' ? (
          <TutorialsHub
            initialGameTab={wordBankGameFilter}
            onBack={
              returnToGameAfterSubView !== 'none'
                ? () => {
                    const target = returnToGameAfterSubView;
                    setReturnToGameAfterSubView('none');
                    setActiveGame(target);
                  }
                : undefined
            }
          />
        ) : activeTab === 'settings' ? (
          <SettingsView
            settings={settings}
            onUpdateSettings={updateSettings}
            onResetAllData={handleResetAllData}
            usedWordsCount={usedWordsHistory.length}
            onClearUsedWordsHistory={() => setUsedWordsHistory([])}
          />
        ) : (
          /* HUB / MAIN LOBBY VIEW */
          <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 pb-28">
            {/* Hero Banner */}
            <div className="rounded-[32px] bg-[#F2EFF7] dark:bg-[#16161D] border-2 border-[#E2DEC9] dark:border-[#D4AF37]/50 p-6 sm:p-10 mb-8 shadow-sm">
              <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
                <div className="text-center lg:text-right max-w-2xl">
                  <div className="text-xs sm:text-sm font-bold text-[#115738] dark:text-[#D4AF37] mb-2">
                    یک تفریح سالم و صمیمانه!
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-bold text-[#1A1F1C] dark:text-[#F5F2EB] leading-tight">
                    بازی دورهمی
                  </h1>
                  <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 mt-3 leading-relaxed">
                    گوشی را بگذار وسط جمع و بازی را انتخاب کن؛ از کشف جاسوس تا رمزگشایی، ادابازی و کل‌کل سرعتی.
                  </p>
                </div>

                <div className="shrink-0">
                  <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-[32px] overflow-hidden border-2 border-[#D4AF37] shadow-lg bg-[#0D0D0F]">
                    <img
                      src={assetUrl('assets/app/logo-dorehami.jpg')}
                      alt="تصویر بازی دورهمی"
                      decoding="async"
                      className="w-full h-full object-cover block"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 4 MAIN GRAPHICAL GAME CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 1: Spy Game (بازی جاسوس) */}
              <div className="group rounded-[28px] bg-[#F2EFF7] dark:bg-[#16161D] border-2 border-[#E2DEC9] dark:border-[#D4AF37]/40 hover:border-[#115738] dark:hover:border-[#D4AF37] p-6 flex flex-col justify-between transition-colors shadow-sm">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div className="w-24 h-28 rounded-2xl overflow-hidden border-2 border-[#D4AF37] shadow-md shrink-0 bg-[#0D1117]">
                      <img
                        src={assetUrl('assets/app/spy-cover.jpg')}
                        alt="نمایه بازی جاسوس"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-top block"
                      />
                    </div>
                    <div className="text-left">
                      <span className="text-xs font-bold text-[#115738] dark:text-[#D4AF37]">
                        تعداد نفرات از ۳ به بالا • نقش مخفی
                      </span>
                    </div>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold text-[#1A1F1C] dark:text-[#F5F2EB] mb-2.5">
                    بازی جاسوس
                  </h2>
                  <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed mb-6">
                    همه یک کلمه را می‌دانند جز یک جاسوس! با سؤال‌های زیرکانه دست جاسوس را رو کن، یا اگر خودت جاسوسی، آن‌قدر حرفه‌ای بازی کن که کسی به تو شک نکند.
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="enter-spy-btn"
                  onClick={() => handleEnterGame('spy')}
                  className="w-full min-h-[54px] rounded-2xl bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black font-bold text-base flex items-center justify-center gap-2 shadow-md hover:opacity-95 transition cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>شکار جاسوس</span>
                </button>
              </div>

              {/* Card 2: Pantomime (بازی ادابازی) */}
              <div className="group rounded-[28px] bg-[#F2EFF7] dark:bg-[#16161D] border-2 border-[#E2DEC9] dark:border-[#D4AF37]/40 hover:border-purple-700 dark:hover:border-[#D4AF37] p-6 flex flex-col justify-between transition-all shadow-sm hover:shadow-xl">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <PantomimeCrestSVG className="w-24 h-24 shrink-0 group-hover:scale-105 transition-transform" />
                    <div className="text-left">
                      <span className="text-xs font-bold text-purple-700 dark:text-[#D4AF37]">
                        ۲ تا ۴ تیم • ۶ حالت متنوع بازی
                      </span>
                    </div>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold text-[#1A1F1C] dark:text-[#F5F2EB] mb-2.5">
                    بازی ادابازی
                  </h2>
                  <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed mb-6">
                    بدون یک کلمه حرف، فقط با ادا و اشاره عبارت‌ها و ضرب‌المثل‌های سخت را به هم‌تیمی‌ات برسان. هر چه ثانیه‌ها کمتر می‌شود، بازی خنده‌دارتر و سخت‌تر است!
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="enter-pantomime-btn"
                  onClick={() => handleEnterGame('pantomime')}
                  className="w-full min-h-[54px] rounded-2xl bg-purple-800 dark:bg-[#D4AF37] text-white dark:text-black font-bold text-base flex items-center justify-center gap-2 shadow-md hover:opacity-95 transition cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>شروع ادابازی</span>
                </button>
              </div>

              {/* Card 3: Dowr Game (بازی دُور) */}
              <div className="group rounded-[28px] bg-[#F2EFF7] dark:bg-[#16161D] border-2 border-[#E2DEC9] dark:border-[#D4AF37]/40 hover:border-red-600 dark:hover:border-[#D4AF37] p-6 flex flex-col justify-between transition-all shadow-sm hover:shadow-xl">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <DowrBombSVG className="w-24 h-24 shrink-0 group-hover:scale-105 transition-transform" />
                    <div className="text-left">
                      <span className="text-xs font-bold text-red-600 dark:text-[#D4AF37]">
                        تیمی • سرعتی
                      </span>
                    </div>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold text-[#1A1F1C] dark:text-[#F5F2EB] mb-2.5">
                    بازی دُور
                  </h2>
                  <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed mb-6">
                    بمب روشن شده و زمان علیه توست! سریع کلمه را توضیح بده تا هم‌تیمی روبه‌رویت حدس بزند و قبل از انفجار، گوشی را دست نفر بعدی بده.
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="enter-dowr-btn"
                  onClick={() => handleEnterGame('dowr')}
                  className="w-full min-h-[54px] rounded-2xl bg-red-600 dark:bg-[#D4AF37] text-white dark:text-black font-bold text-base flex items-center justify-center gap-2 shadow-md hover:opacity-95 transition cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>روشن کردن بمب</span>
                </button>
              </div>

              {/* Card 4: Codenames (بازی اسم رمز) */}
              <div className="group rounded-[28px] bg-[#F2EFF7] dark:bg-[#16161D] border-2 border-[#E2DEC9] dark:border-[#D4AF37]/40 hover:border-sky-600 dark:hover:border-[#D4AF37] p-6 flex flex-col justify-between transition-colors shadow-sm">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div className="w-24 h-28 rounded-2xl overflow-hidden border-2 border-[#D4AF37] shadow-md shrink-0 bg-[#18181B]">
                      <img
                        src={assetUrl('assets/app/codenames-box.jpg')}
                        alt="نمایه جعبه بازی اسم رمز"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover block"
                      />
                    </div>
                    <div className="text-left">
                      <span className="text-xs font-bold text-sky-700 dark:text-[#D4AF37]">
                        دو تیمه • جدول ۵×۵
                      </span>
                    </div>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold text-[#1A1F1C] dark:text-[#F5F2EB] mb-2.5">
                    بازی اسم رمز
                  </h2>
                  <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed mb-6">
                    فقط یک کلمه و یک عدد! به‌عنوان سرگروه، سرنخی بده که تیمت تمام مأموران خودی را پیدا کند؛ اما حواستان باشد سراغ کارت سیاه «آدمکش» نروید.
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="enter-codenames-btn"
                  onClick={() => handleEnterGame('codenames')}
                  className="w-full min-h-[54px] rounded-2xl bg-sky-700 dark:bg-[#D4AF37] text-white dark:text-black font-bold text-base flex items-center justify-center gap-2 shadow-md hover:opacity-95 transition cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>شروع مأموریت</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Fixed Bottom Navigation Bar (5 Tabs with Lucide Icons) */}
      <nav
        aria-label="ناوبری پایین صفحه"
        className="fixed bottom-0 left-0 right-0 z-40 bg-[#F6F4EC]/95 dark:bg-[#0D0D0F]/95 border-t border-[#E2DEC9] dark:border-[#D4AF37]/30 px-2 safe-pb"
      >
        <div className="max-w-xl mx-auto grid grid-cols-5 items-center h-16">
          {(
            [
              { id: 'hub', label: 'خانه', icon: Home },
              { id: 'players', label: 'بازیکنان', icon: Users },
              { id: 'words', label: 'بانک کلمات', icon: FileText },
              { id: 'tutorials', label: 'آموزش‌ها', icon: BookOpen },
              { id: 'settings', label: 'تنظیمات', icon: Settings },
            ] as const
          ).map((item) => {
            const IconComp = item.icon;
            const isSelected = activeGame === 'none' && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  SoundEngine.playClick();
                  setReturnToGameAfterSubView('none');
                  setActiveGame('none');
                  setActiveTab(item.id);
                }}
                className={`min-h-[48px] flex flex-col items-center justify-center transition cursor-pointer ${
                  isSelected
                    ? 'text-[#115738] dark:text-[#D4AF37] font-bold'
                    : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                <IconComp className="w-5 h-5" />
                <span className="text-[11px] mt-1 whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
