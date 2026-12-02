// Web Audio API Sound Synthesizer, Background Music Manager & 3-Second Alarm Engine (100% Offline)
import { assetUrl } from './assetPath';

const BG_TRACKS = [
  assetUrl('assets/audio/music-1.mp3'),
  assetUrl('assets/audio/music-2.mp3'),
  assetUrl('assets/audio/music-3.mp3'),
] as const;
const ALARM_SRC = assetUrl('assets/audio/alarm.mp3');
const BG_TRACK_STORAGE_KEY = 'bazi_dorehami_last_bg_track';

class SoundEngineClass {
  private ctx: AudioContext | null = null;
  private _soundEnabled: boolean = true;
  public vibrationEnabled: boolean = true;

  // Background Music State (music-1.mp3, music-2.mp3 & music-3.mp3)
  private bgAudio: HTMLAudioElement | null = null;
  private currentBgTrackIndex: number = 0;
  private loadedBgTrackIndex: number = -1;
  private hasInitializedSessionTrack: boolean = false;
  private inAppSpace: boolean = false;
  private unlockListenerAttached: boolean = false;
  private lifecycleListenerAttached: boolean = false;
  private audioContextUnlocked: boolean = false;

  // 3-Second Alarm Audio State (alarm.mp3)
  private alarmAudio: HTMLAudioElement | null = null;
  private alarmStopTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.initSessionTrackIndex();
      this.attachInteractionUnlock();
      this.attachLifecycleListeners();
    }
  }

  public get soundEnabled(): boolean {
    return this._soundEnabled;
  }

  public set soundEnabled(enabled: boolean) {
    this._soundEnabled = enabled;
    if (!enabled) {
      this.pauseBgMusic();
      this.stopAlarm();
    } else if (this.inAppSpace) {
      this.resumeOrStartBgMusic();
    }
  }

  private initSessionTrackIndex() {
    if (this.hasInitializedSessionTrack) return;
    this.hasInitializedSessionTrack = true;
    try {
      const lastSaved = localStorage.getItem(BG_TRACK_STORAGE_KEY);
      const parsed = lastSaved !== null ? parseInt(lastSaved, 10) : -1;
      const nextIndex =
        !Number.isNaN(parsed) && parsed >= 0 && parsed < BG_TRACKS.length
          ? (parsed + 1) % BG_TRACKS.length
          : 0;
      this.currentBgTrackIndex = nextIndex;
      localStorage.setItem(BG_TRACK_STORAGE_KEY, String(nextIndex));
    } catch {
      this.currentBgTrackIndex = 0;
    }
  }

  private getContext(): AudioContext | null {
    if (!this._soundEnabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Unlocks Web Audio API (AudioContext) on first user gesture for Android WebView / iOS Safari.
   */
  public unlockAudio() {
    if (typeof window === 'undefined') return;
    try {
      if (!this.audioContextUnlocked) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          if (!this.ctx) {
            this.ctx = new AudioCtx();
          }
          if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
          }
          // Play a 1-sample silent buffer to permanently unlock WebView audio output
          const silentBuffer = this.ctx.createBuffer(1, 1, 22050);
          const src = this.ctx.createBufferSource();
          src.buffer = silentBuffer;
          src.connect(this.ctx.destination);
          src.start(0);
          this.audioContextUnlocked = true;
        }
      } else if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore unlock failures on restricted devices
    }
  }

  /**
   * Synchronously unlocks audio and starts App Space background music right inside a user tap
   * (e.g., tapping the Logo Motion splash to enter the main game screen).
   */
  public unlockAndStartAppSpaceMusic() {
    this.unlockAudio();
    this.inAppSpace = true;
    this.initSessionTrackIndex();
    if (this._soundEnabled) {
      this.resumeOrStartBgMusic();
    }
  }

  /**
   * Controls whether the user is currently in the App Space (Hub, Tutorials, Words Bank,
   * Players Manager, Settings) after the Logo Motion Splash has finished.
   * - During Logo Motion Splash (`inAppSpace = false`): Background music does NOT play.
   * - Inside any of the 4 games (`inAppSpace = false`): Background music stops/pauses.
   * - Immediately after Logo Motion finishes (`inAppSpace = true`): Background music starts
   *   playing right away and rotates sequentially between tracks 1, 2 & 3.
   */
  public setAppSpaceMusicActive(active: boolean) {
    this.inAppSpace = active;
    if (typeof window === 'undefined') return;

    if (!active) {
      this.pauseBgMusic();
      return;
    }

    this.initSessionTrackIndex();
    this.attachInteractionUnlock();
    this.attachLifecycleListeners();

    if (this._soundEnabled) {
      this.resumeOrStartBgMusic();
    }
  }

  private ensureBgAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.bgAudio) {
      const audio = new Audio(BG_TRACKS[this.currentBgTrackIndex]);
      this.loadedBgTrackIndex = this.currentBgTrackIndex;
      audio.preload = 'auto';
      audio.volume = 0.45;
      audio.addEventListener('ended', () => {
        // Rotate to the next track in the 3-track cycle when current track finishes
        this.currentBgTrackIndex = (this.currentBgTrackIndex + 1) % BG_TRACKS.length;
        try {
          localStorage.setItem(BG_TRACK_STORAGE_KEY, String(this.currentBgTrackIndex));
        } catch {
          // Ignore storage error
        }
        if (this.bgAudio) {
          this.bgAudio.src = BG_TRACKS[this.currentBgTrackIndex];
          this.loadedBgTrackIndex = this.currentBgTrackIndex;
          this.bgAudio.currentTime = 0;
          if (this.inAppSpace && this._soundEnabled) {
            this.bgAudio.play().catch(() => {});
          }
        }
      });
      this.bgAudio = audio;
    }
    return this.bgAudio;
  }

  private resumeOrStartBgMusic() {
    if (!this.inAppSpace || !this._soundEnabled) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    const audio = this.ensureBgAudio();
    if (!audio) return;
    if (this.loadedBgTrackIndex !== this.currentBgTrackIndex) {
      audio.src = BG_TRACKS[this.currentBgTrackIndex];
      this.loadedBgTrackIndex = this.currentBgTrackIndex;
    }
    if (audio.paused) {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Autoplay blocked until first touch in WebView; global unlock listener will start immediately
        });
      }
    }
  }

  private pauseBgMusic() {
    if (this.bgAudio && !this.bgAudio.paused) {
      try {
        this.bgAudio.pause();
      } catch {
        // Ignore
      }
    }
  }

  private attachInteractionUnlock() {
    if (this.unlockListenerAttached || typeof window === 'undefined') return;
    this.unlockListenerAttached = true;

    const tryUnlock = () => {
      this.unlockAudio();
      if (this.inAppSpace && this._soundEnabled) {
        const audio = this.ensureBgAudio();
        if (audio && audio.paused) {
          audio.play().catch(() => {});
        }
      }
    };

    window.addEventListener('touchstart', tryUnlock, { passive: true });
    window.addEventListener('pointerdown', tryUnlock, { passive: true });
    window.addEventListener('click', tryUnlock, { passive: true });
    window.addEventListener('keydown', tryUnlock, { passive: true });
  }

  private attachLifecycleListeners() {
    if (this.lifecycleListenerAttached || typeof document === 'undefined') return;
    this.lifecycleListenerAttached = true;

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pauseBgMusic();
        this.stopAlarm();
      } else if (this.inAppSpace && this._soundEnabled) {
        this.resumeOrStartBgMusic();
      }
    });

    window.addEventListener('pagehide', () => {
      this.pauseBgMusic();
      this.stopAlarm();
    });
  }

  public stopAlarm() {
    if (this.alarmStopTimeout) {
      clearTimeout(this.alarmStopTimeout);
      this.alarmStopTimeout = null;
    }
    if (this.alarmAudio) {
      try {
        this.alarmAudio.pause();
        this.alarmAudio.currentTime = 0;
      } catch {
        // Ignore
      }
    }
  }

  public vibrate(pattern: number | number[]) {
    if (!this.vibrationEnabled) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore on unsupported devices
      }
    }
  }

  public playClick() {
    if (this.inAppSpace && this._soundEnabled && this.bgAudio && this.bgAudio.paused) {
      this.bgAudio.play().catch(() => {});
    }
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.045);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.045);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch {
      // Ignore audio errors
    }
  }

  public playTick() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.03);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch {
      // Ignore
    }
  }

  // Urgency level: 1 (10-6s remaining) or 2 (5-1s remaining, double beep + haptic)
  public playWarningBeep(urgencyLevel: 1 | 2 = 1) {
    if (urgencyLevel === 2) {
      this.vibrate(100);
    } else {
      this.vibrate(45);
    }

    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const triggerBeep = (offset: number, freq: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + offset);
        osc.frequency.setValueAtTime(freq * 1.12, ctx.currentTime + offset + 0.06);

        gain.gain.setValueAtTime(0.2, ctx.currentTime + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.12);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + offset);
        osc.stop(ctx.currentTime + offset + 0.13);
      };

      triggerBeep(0, urgencyLevel === 2 ? 980 : 780);
      if (urgencyLevel === 2) {
        triggerBeep(0.22, 1120);
      }
    } catch {
      // Ignore
    }
  }

  public playSuccess() {
    this.vibrate(60);
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const startTime = ctx.currentTime + idx * 0.065;
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.18, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.22);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.24);
      });
    } catch {
      // Ignore
    }
  }

  public playPenalty() {
    this.vibrate([120, 60, 120]);
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(140, ctx.currentTime + 0.28);

      gain.gain.setValueAtTime(0.22, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.32);
    } catch {
      // Ignore
    }
  }

  /**
   * Plays 3 seconds of the uploaded `alarm.mp3` siren sound when:
   * - Any game timer runs out, OR
   * - A hand/round finishes and win/loss is announced.
   */
  public playAlarmExplosion() {
    this.vibrate([400, 100, 500]);
    if (!this._soundEnabled) return;
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return;

    try {
      if (this.alarmStopTimeout) {
        clearTimeout(this.alarmStopTimeout);
        this.alarmStopTimeout = null;
      }

      if (!this.alarmAudio) {
        this.alarmAudio = new Audio(ALARM_SRC);
        this.alarmAudio.preload = 'auto';
        this.alarmAudio.volume = 0.85;
      }

      this.alarmAudio.currentTime = 0;
      this.alarmAudio.play().catch(() => {});

      // Stop exactly after 3 seconds (3000ms) as requested
      this.alarmStopTimeout = setTimeout(() => {
        if (this.alarmAudio) {
          try {
            this.alarmAudio.pause();
            this.alarmAudio.currentTime = 0;
          } catch {
            // Ignore
          }
        }
        this.alarmStopTimeout = null;
      }, 3000);
    } catch {
      // Ignore audio errors
    }
  }
}

export const SoundEngine = new SoundEngineClass();

