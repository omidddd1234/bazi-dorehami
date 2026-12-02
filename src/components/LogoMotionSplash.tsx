import React, { useEffect, useState } from 'react';
import { Play, Sparkles } from 'lucide-react';
import { SoundEngine } from '../utils/soundEngine';
import { assetUrl } from '../utils/assetPath';

interface LogoMotionSplashProps {
  onComplete: () => void;
}

export const LogoMotionSplash: React.FC<LogoMotionSplashProps> = ({ onComplete }) => {
  const [stage, setStage] = useState<'enter' | 'glow' | 'exit'>('enter');

  useEffect(() => {
    const glowTimer = setTimeout(() => {
      setStage('glow');
    }, 250);

    const exitTimer = setTimeout(() => {
      setStage('exit');
    }, 3600);

    const finishTimer = setTimeout(() => {
      SoundEngine.setAppSpaceMusicActive(true);
      onComplete();
    }, 4000);

    return () => {
      clearTimeout(glowTimer);
      clearTimeout(exitTimer);
      clearTimeout(finishTimer);
    };
  }, [onComplete]);

  const handleSkip = () => {
    SoundEngine.unlockAndStartAppSpaceMusic();
    SoundEngine.playClick();
    onComplete();
  };

  return (
    <div
      onClick={handleSkip}
      role="dialog"
      aria-label="لوگو موشن آغازین بازی دورهمی"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#07070C] text-[#F5F2EB] overflow-hidden select-none cursor-pointer safe-inset-pad transition-opacity duration-400 ${
        stage === 'exit' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Ambient Radial Golden & Neon Spotlights */}
      <div
        className={`absolute w-[460px] h-[460px] sm:w-[640px] sm:h-[640px] rounded-full bg-gradient-to-tr from-[#D4AF37]/30 via-sky-500/20 to-purple-600/20 blur-3xl transition-all duration-1000 ${
          stage === 'enter' ? 'scale-50 opacity-0' : 'scale-110 opacity-100'
        }`}
      />

      {/* Large, Unobstructed 4-Game Artwork Logo */}
      <div
        className={`relative flex items-center justify-center transition-all duration-700 ease-out ${
          stage === 'enter'
            ? 'scale-75 opacity-0 translate-y-6'
            : 'scale-100 opacity-100 translate-y-0'
        }`}
      >
        <div className="absolute -inset-3 sm:-inset-4 rounded-[44px] border-2 border-[#D4AF37]/45 animate-pulse" />
        <div className="absolute -inset-2 rounded-[40px] bg-gradient-to-b from-[#FCE79C]/35 via-[#D4AF37]/20 to-transparent blur-md" />

        <div className="relative w-64 h-64 sm:w-96 sm:h-96 rounded-[36px] overflow-hidden border-[3px] border-[#D4AF37] shadow-[0_24px_80px_rgba(212,175,55,0.5)] bg-[#0E0E16]">
          <img
            src={assetUrl('assets/app/logo-dorehami.jpg')}
            alt="تصویر بازی دورهمی"
            className={`w-full h-full object-cover transition-transform duration-[3600ms] ease-out ${
              stage === 'glow' ? 'scale-[1.03]' : 'scale-100'
            }`}
          />
          <div
            className={`absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent transition-transform duration-1000 ease-in-out ${
              stage === 'enter' ? '-translate-x-full' : 'translate-x-full'
            }`}
          />
        </div>
      </div>

      {/* Hero Slogan & Progress Bar (Without redundant game names text) */}
      <div
        className={`mt-6 text-center w-full max-w-md transition-all duration-700 delay-100 ${
          stage === 'enter' ? 'opacity-0 translate-y-6' : 'opacity-100 translate-y-0'
        }`}
      >
        <div className="px-6 py-4 rounded-2xl bg-gradient-to-b from-[#1A1813]/95 to-[#12110E]/95 border border-[#D4AF37]/55 shadow-[0_12px_32px_rgba(0,0,0,0.75)]">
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
              className={`h-full rounded-full bg-gradient-to-l from-[#FCE79C] to-[#D4AF37] transition-all duration-[3600ms] ease-linear ${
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
            className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-[#D4AF37]/40 text-xs font-bold text-[#FCE79C] flex items-center gap-1.5 transition cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>ورود به بازی دورهمی</span>
          </button>
        </div>
      </div>
    </div>
  );
};
