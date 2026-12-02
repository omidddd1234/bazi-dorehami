import React, { useEffect, useState, useRef } from 'react';
import { Play, Pause, Plus, RotateCcw, Volume2, AlertTriangle } from 'lucide-react';
import { SoundEngine } from '../utils/soundEngine';

interface SmartTimerProps {
  initialSeconds: number;
  isRunning: boolean;
  onToggleRun: () => void;
  onReset?: () => void;
  onTimeUp: () => void;
  onAddExtraTime?: (addedSeconds: number) => void;
  onRemainingChange?: (remainingSeconds: number) => void;
  hiddenNumbers?: boolean;
  urgentThresholdSeconds?: number;
  extraTimeOptions?: number[];
  label?: string;
}

export const SmartTimer: React.FC<SmartTimerProps> = ({
  initialSeconds,
  isRunning,
  onToggleRun,
  onReset,
  onTimeUp,
  onAddExtraTime,
  onRemainingChange,
  hiddenNumbers = false,
  urgentThresholdSeconds = 10,
  extraTimeOptions = [30, 60],
  label = 'زمان باقی‌مانده',
}) => {
  const [remaining, setRemaining] = useState<number>(initialSeconds);
  const [totalCapacity, setTotalCapacity] = useState<number>(initialSeconds);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    setRemaining(initialSeconds);
    setTotalCapacity(initialSeconds);
  }, [initialSeconds]);

  // Request screen Wake Lock while timer is active so phone screen never turns off mid-game
  useEffect(() => {
    const requestWakeLock = async () => {
      if (isRunning && typeof navigator !== 'undefined' && 'wakeLock' in navigator) {
        try {
          wakeLockRef.current = await navigator.wakeLock.request('screen');
        } catch {
          // Ignore wakeLock permission errors in iframe
        }
      } else if (!isRunning && wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
    };
    requestWakeLock();
    return () => {
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
    };
  }, [isRunning]);

  const onTimeUpRef = useRef(onTimeUp);
  const onRemainingChangeRef = useRef(onRemainingChange);
  useEffect(() => {
    onTimeUpRef.current = onTimeUp;
    onRemainingChangeRef.current = onRemainingChange;
  }, [onTimeUp, onRemainingChange]);

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      setRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning]);

  useEffect(() => {
    if (onRemainingChangeRef.current) {
      onRemainingChangeRef.current(remaining);
    }
    if (!isRunning) return;

    if (remaining > 0 && remaining <= urgentThresholdSeconds) {
      SoundEngine.playWarningBeep(remaining <= 5 ? 2 : 1);
    } else if (remaining > urgentThresholdSeconds && remaining < initialSeconds && remaining % 2 === 0) {
      SoundEngine.playTick();
    } else if (remaining === 0) {
      SoundEngine.playAlarmExplosion();
      onTimeUpRef.current();
    }
  }, [remaining, isRunning, urgentThresholdSeconds, initialSeconds]);

  const handleAddExtra = (sec: number) => {
    SoundEngine.playClick();
    const updated = remaining + sec;
    setRemaining(updated);
    setTotalCapacity((prev) => Math.max(prev, updated));
    if (onAddExtraTime) onAddExtraTime(sec);
  };

  const handleReset = () => {
    SoundEngine.playClick();
    setRemaining(initialSeconds);
    setTotalCapacity(initialSeconds);
    if (onRemainingChange) onRemainingChange(initialSeconds);
    if (onReset) onReset();
  };

  const isUrgent = remaining > 0 && remaining <= urgentThresholdSeconds;
  const isFinished = remaining === 0;
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const progressPct = totalCapacity > 0 ? Math.min(100, Math.max(0, (remaining / totalCapacity) * 100)) : 0;
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPct / 100) * circumference;

  return (
    <div
      className={`relative rounded-2xl p-5 transition-all border-2 ${
        isUrgent
          ? 'bg-red-950/90 border-red-500 text-red-100 animate-pulse-urgent'
          : isFinished
          ? 'bg-red-900/40 border-red-600 text-red-200'
          : 'bg-[#F2EFF7] dark:bg-[#17171C] border-[#E2DEC9] dark:border-[#D4AF37]/40 text-[#1A1F1C] dark:text-[#F5F2EB]'
      }`}
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Circular Progress & Digital Readout */}
        <div className="flex items-center gap-4">
          <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 136 136">
              <circle
                cx="68"
                cy="68"
                r={radius}
                fill="none"
                stroke={isUrgent ? 'rgba(239,68,68,0.25)' : 'rgba(148,163,184,0.2)'}
                strokeWidth="10"
              />
              <circle
                cx="68"
                cy="68"
                r={radius}
                fill="none"
                stroke={isUrgent || isFinished ? '#EF4444' : '#115738'}
                className="dark:stroke-[#D4AF37] transition-all duration-300"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={hiddenNumbers ? circumference * 0.35 : strokeDashoffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {hiddenNumbers ? (
                <div className="flex flex-col items-center">
                  <Volume2 className={`w-7 h-7 ${isUrgent ? 'text-red-400 animate-bounce' : 'text-[#115738] dark:text-[#D4AF37]'}`} />
                  <span className="text-xs font-bold mt-1">زمان مخفی</span>
                </div>
              ) : (
                <span
                  className={`text-3xl font-black tabular-nums tracking-tight ${
                    isUrgent ? 'text-red-400' : 'text-[#115738] dark:text-[#D4AF37]'
                  }`}
                >
                  {formattedTime}
                </span>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              {isUrgent && <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />}
              <span className="text-sm font-bold opacity-85">
                {isUrgent ? 'هشدار! ثانیه‌های پایانی' : isFinished ? 'زمان به پایان رسید!' : label}
              </span>
            </div>
            <p className="text-xs opacity-70 mt-1 max-w-xs">
              {isUrgent
                ? 'صدای هشدار مکرر و ویبره فعال است؛ سریع تصمیم بگیرید!'
                : 'می‌توانید در هر لحظه زمان اضافه به دور فعلی بیفزایید.'}
            </p>
          </div>
        </div>

        {/* Controls & Floating + Extra Time Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              SoundEngine.playClick();
              onToggleRun();
            }}
            className={`min-h-[44px] px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-transform active:scale-95 cursor-pointer ${
              isRunning
                ? 'bg-amber-600 text-white hover:bg-amber-700'
                : 'bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black hover:opacity-95'
            }`}
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isRunning ? 'توقف موقت' : 'ادامه تایمر'}</span>
          </button>

          {extraTimeOptions.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => handleAddExtra(sec)}
              className="min-h-[44px] px-3.5 py-2.5 rounded-xl font-bold text-xs bg-white dark:bg-[#23232B] border border-[#115738]/30 dark:border-[#D4AF37]/50 text-[#115738] dark:text-[#D4AF37] hover:bg-[#115738]/10 flex items-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
              title={`افزودن ${sec} ثانیه وقت اضافه`}
            >
              <Plus className="w-4 h-4" />
              <span>{sec === 60 ? '۱ دقیقه وقت اضافه' : `${sec} ثانیه وقت اضافه`}</span>
            </button>
          ))}

          {onReset && (
            <button
              type="button"
              onClick={handleReset}
              aria-label="بازنشانی تایمر"
              className="min-h-[44px] min-w-[44px] p-2.5 rounded-xl bg-white/80 dark:bg-[#23232B] border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-800 flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
