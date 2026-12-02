import React from 'react';
import {
  Volume2,
  VolumeX,
  Vibrate,
  RotateCcw,
  Sun,
  Moon,
  Monitor,
  Check,
  Database,
} from 'lucide-react';
import { AppSettings, ThemeMode } from '../types';
import { SoundEngine } from '../utils/soundEngine';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onResetAllData: () => void;
  usedWordsCount: number;
  onClearUsedWordsHistory: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetAllData,
  usedWordsCount,
  onClearUsedWordsHistory,
}) => {
  const [confirmReset, setConfirmReset] = React.useState(false);

  return (
    <div className="max-w-3xl mx-auto py-6 px-4 pb-24">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1A1F1C] dark:text-[#F5F2EB]">
          تنظیمات کلی برنامه
        </h1>
        <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
          مدیریت تم ظاهری، سنتزکننده صوتی، بازخورد لرزشی (ویبره) و حافظه داخلی گوشی
        </p>
      </div>

      {/* 1. Theme Mode Selector (Matches Screenshot 2) */}
      <div className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/40 p-5 sm:p-6 mb-5">
        <h2 className="text-lg font-bold mb-3">تم و ظاهر برنامه (۳ حالت)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(
            [
              {
                id: 'system',
                title: 'پیش‌فرض سیستم',
                desc: 'هماهنگ با تنظیمات گوشی',
                icon: <Monitor className="w-5 h-5" />,
              },
              {
                id: 'light',
                title: 'تم روشن کلاسیک',
                desc: 'کرم گرم و سبز یشمی',
                icon: <Sun className="w-5 h-5" />,
              },
              {
                id: 'dark',
                title: 'تم تیره و طلایی',
                desc: 'سبک جاسوس حرفه‌ای',
                icon: <Moon className="w-5 h-5" />,
              },
            ] as { id: ThemeMode; title: string; desc: string; icon: React.ReactNode }[]
          ).map((item) => {
            const active = settings.theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  SoundEngine.playClick();
                  onUpdateSettings({ theme: item.id });
                }}
                className={`p-4 rounded-2xl border text-right flex flex-col justify-between gap-3 transition cursor-pointer ${
                  active
                    ? 'bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black border-[#115738] dark:border-[#D4AF37] shadow-md'
                    : 'bg-white dark:bg-[#22222C] border-stone-200 dark:border-stone-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  {item.icon}
                  {active && <Check className="w-5 h-5" />}
                </div>
                <div>
                  <div className="text-sm font-bold">{item.title}</div>
                  <div className="text-xs opacity-80 mt-0.5">{item.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Audio Synthesizer & Haptics */}
      <div className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/40 p-5 sm:p-6 mb-5 space-y-4">
        <h2 className="text-lg font-bold">موتور صدا، هشدار مکرر و ویبره</h2>

        <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-[#22222C] border border-stone-200 dark:border-stone-700">
          <div className="flex items-center gap-3">
            {settings.soundEnabled ? (
              <Volume2 className="w-6 h-6 text-[#115738] dark:text-[#D4AF37]" />
            ) : (
              <VolumeX className="w-6 h-6 text-stone-400" />
            )}
            <div>
              <div className="text-sm font-bold">افکت‌های صوتی و بوق هشدار مکرر تایمر</div>
              <div className="text-xs text-stone-500 dark:text-stone-400">
                تولید صدای تیک‌تاک، آژیر ۱۰ ثانیه پایانی و انفجار بمب به‌صورت ۱۰۰٪ آفلاین
              </div>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.soundEnabled}
            onClick={() => {
              const next = !settings.soundEnabled;
              SoundEngine.soundEnabled = next;
              if (next) SoundEngine.playSuccess();
              onUpdateSettings({ soundEnabled: next });
            }}
            className={`w-14 h-8 rounded-full p-1 transition-colors flex items-center cursor-pointer ${
              settings.soundEnabled
                ? 'bg-[#115738] dark:bg-[#D4AF37] justify-end'
                : 'bg-stone-300 dark:bg-stone-700 justify-start'
            }`}
          >
            <span className="w-6 h-6 rounded-full bg-white shadow-md block" />
          </button>
        </div>

        <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-[#22222C] border border-stone-200 dark:border-stone-700">
          <div className="flex items-center gap-3">
            <Vibrate className="w-6 h-6 text-[#115738] dark:text-[#D4AF37]" />
            <div>
              <div className="text-sm font-bold">لرزش و ویبره (بازخورد لمسی)</div>
              <div className="text-xs text-stone-500 dark:text-stone-400">
                ویبره هشدار در ۵ ثانیه آخر و لرزش ممتد ۱ ثانیه‌ای در لحظه پایان زمان
              </div>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.vibrationEnabled}
            onClick={() => {
              const next = !settings.vibrationEnabled;
              SoundEngine.vibrationEnabled = next;
              if (next) SoundEngine.vibrate(100);
              onUpdateSettings({ vibrationEnabled: next });
            }}
            className={`w-14 h-8 rounded-full p-1 transition-colors flex items-center cursor-pointer ${
              settings.vibrationEnabled
                ? 'bg-[#115738] dark:bg-[#D4AF37] justify-end'
                : 'bg-stone-300 dark:bg-stone-700 justify-start'
            }`}
          >
            <span className="w-6 h-6 rounded-full bg-white shadow-md block" />
          </button>
        </div>

        {/* Test Sound & Vibration Button */}
        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            onClick={() => SoundEngine.playWarningBeep(2)}
            className="min-h-[42px] px-4 rounded-xl bg-amber-600 text-white text-xs font-bold cursor-pointer"
          >
            تست صدای هشدار ثانیه‌های آخر
          </button>
          <button
            type="button"
            onClick={() => SoundEngine.playAlarmExplosion()}
            className="min-h-[42px] px-4 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
          >
            تست صدای انفجار بمب و ویبره پایان
          </button>
        </div>
      </div>

      {/* 3. LocalStorage & Anti-Repeat Word Memory Management */}
      <div className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/40 p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-3">
          <Database className="w-6 h-6 text-[#115738] dark:text-[#D4AF37]" />
          <h2 className="text-lg font-bold">حافظه دائمی و سیستم ضدتکرار کلمات</h2>
        </div>
        <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed mb-4">
          برنامه تا این لحظه <strong className="tabular-nums">{usedWordsCount}</strong> کلمه بازی‌شده را در حافظه نگه داشته تا در دست‌های بعدی کلمه تکراری نیاید.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              SoundEngine.playClick();
              onClearUsedWordsHistory();
            }}
            className="min-h-[44px] px-4 rounded-xl bg-white dark:bg-[#22222C] border border-stone-300 dark:border-stone-700 text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>صفر کردن تاریخچه کلمات بازی‌شده ({usedWordsCount} کلمه)</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[44px] px-4 rounded-xl bg-red-600/15 text-red-600 dark:text-red-400 border border-red-500/30 text-xs font-bold cursor-pointer"
            >
              بازگردانی کل برنامه به تنظیمات کارخانه
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  setConfirmReset(false);
                }}
                className="min-h-[44px] px-4 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
              >
                تأیید حذف و بازنشانی کامل
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[44px] px-3 rounded-xl bg-stone-200 dark:bg-stone-800 text-xs font-bold cursor-pointer"
              >
                انصراف
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
