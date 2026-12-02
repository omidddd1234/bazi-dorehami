import React, { useEffect, useRef, useState } from 'react';
import { Play, Sparkles } from 'lucide-react';
import { SoundEngine } from '../utils/soundEngine';
import { assetUrl } from '../utils/assetPath';

interface LogoMotionSplashProps {
  onComplete: () => void;
}

export const LogoMotionSplash: React.FC<LogoMotionSplashProps> = ({ onComplete }) => {
  const [stage, setStage] = useState<'enter' | 'glow' | 'exit'>('enter');
  const onCompleteRef = useRef(onComplete);
  const completedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const finishOnce = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  };

  useEffect(() => {
    const glowTimer = window.setTimeout(() => {
      setStage('glow');
    }, 200);

    const exitTimer = window.setTimeout(() => {
      setStage('exit');
    }, 3550);

    const finishTimer = window.setTimeout(() => {
      SoundEngine.setAppSpaceMusicActive(true);
      finishOnce();
    }, 3950);

    return () => {
      window.clearTimeout(glowTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(finishTimer);
    };
  }, []);

  const handleSkip = () => {
    SoundEngine.unlockAndStartAppSpaceMusic();
    SoundEngine.playClick();
    finishOnce();
  };

  return (
    <div
      onClick={handleSkip}
      role="dialog"
      aria-label="لوگو موشن آغازین بازی دورهمی"
      className={`fixed inset-0 z-50 h-[100dvh] w-full flex flex-col items-center justify-center bg-[#07070C] text-[#F5F2EB] overflow-hidden select-none cursor-pointer safe-inset-pad transition-opacity duration-300 ${
        stage === 'exit' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Lightweight Radial Ambient Glow (Zero GPU blur filters) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(212,175,55,0.22) 0%, rgba(14,165,233,0.08) 38%, rgba(7,7,12,0) 70%)',
        }}
      />

      {/* Large, Unobstructed 4-Game Artwork Logo */}
      <div
        className={`relative flex items-center justify-center transition-transform duration-500 ease-out ${
          stage === 'enter'
            ? 'scale-90 opacity-0 translate-y-4'
            : 'scale-100 opacity-100 translate-y-0'
        }`}
      >
        <div className="pointer-events-none absolute -inset-2.5 sm:-inset-3.5 rounded-[42px] border-2 border-[#D4AF37]/45" />

        <div className="relative w-64 h-64 sm:w-96 sm:h-96 rounded-[36px] overflow-hidden border-[3px] border-[#D4AF37] shadow-xl bg-[#0E0E16]">
          <img
            src={assetUrl('assets/app/logo-dorehami.jpg')}
            alt="تصویر بازی دورهمی"
            decoding="async"
            className={`w-full h-full object-cover transition-transform duration-[3200ms] ease-out ${
              stage === 'glow' ? 'scale-[1.03]' : 'scale-100'
            }`}
          />
        </div>
      </div>

      {/* Hero Slogan & Progress Bar */}
      <div
        className={`relative mt-6 text-center w-full max-w-md transition-opacity duration-500 ${
          stage === 'enter' ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="px-6 py-4 rounded-2xl bg-[#161511]/95 border border-[#D4AF37]/55 shadow-lg">
          <div className="flex items-center justify-center gap-1.5 text-[#D4AF37] mb-1">
            <Sparkles className="w-4 h-4" />
          </div>
          <p className="text-base sm:text-xl font-black text-white leading-relaxed">
            بازی که شروع شد،
            <br />
            <span className="text-[#FCE79C]">وسط میدون نشون بده چند مرده حلاجی!</span>
          </p>
        </div>

        {/* 4-Second Progress Bar & Immediate Enter Button */}
        <div className="mt-5 flex flex-col items-center gap-3">
          <div className="w-56 h-1.5 rounded-full bg-white/10 overflow-hidden p-0.5">
            <div
              className={`h-full rounded-full bg-gradient-to-l from-[#FCE79C] to-[#D4AF37] transition-all duration-[3400ms] ease-linear ${
                stage === 'enter' ? 'w-4' : 'w-full'
              }`}
            />
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSkip();
            }}
            className="px-5 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 border border-[#D4AF37]/45 text-xs font-bold text-[#FCE79C] flex items-center gap-1.5 transition cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>ورود به بازی دورهمی</span>
          </button>
        </div>
      </div>
    </div>
  );
};
