import React, { useState } from 'react';
import { UserPlus, Trash2, CheckSquare, Square, Users, Check } from 'lucide-react';
import { Player } from '../types';
import { TeamEmblemSVG } from './SvgArtworks';
import { SoundEngine } from '../utils/soundEngine';

interface PlayersManagerProps {
  players: Player[];
  onChangePlayers: (updated: Player[]) => void;
  onCloseModal?: () => void;
  isModal?: boolean;
}

export const PlayersManager: React.FC<PlayersManagerProps> = ({
  players,
  onChangePlayers,
  onCloseModal,
  isModal = false,
}) => {
  const [newName, setNewName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const activeCount = players.filter((p) => p.isActive).length;

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      setErrorMsg('لطفاً نام بازیکن را وارد کنید.');
      return;
    }
    if (players.length >= 30) {
      setErrorMsg('حداکثر ۳۰ بازیکن قابل ثبت است.');
      return;
    }
    if (players.some((p) => p.name === trimmed)) {
      setErrorMsg('این نام قبلاً در لیست ثبت شده است.');
      return;
    }

    SoundEngine.playSuccess();
    const nextPlayer: Player = {
      id: `player_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      isActive: true,
      avatarId: players.length % 6,
    };
    onChangePlayers([...players, nextPlayer]);
    setNewName('');
    setErrorMsg('');
  };

  const togglePlayerActive = (id: string) => {
    SoundEngine.playClick();
    onChangePlayers(
      players.map((p) => (p.id === id ? { ...p, isActive: !p.isActive } : p))
    );
  };

  const handleDeletePlayer = (id: string) => {
    if (players.length <= 3) {
      setErrorMsg('حداقل ۳ بازیکن باید در لیست باقی بماند.');
      return;
    }
    SoundEngine.playClick();
    onChangePlayers(players.filter((p) => p.id !== id));
    setErrorMsg('');
  };

  const handleRenamePlayer = (id: string, name: string) => {
    onChangePlayers(
      players.map((p) => (p.id === id ? { ...p, name } : p))
    );
  };

  const selectAll = () => {
    SoundEngine.playClick();
    onChangePlayers(players.map((p) => ({ ...p, isActive: true })));
  };

  return (
    <div className={`${isModal ? '' : 'max-w-4xl mx-auto py-6 px-4'}`}>
      <div className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/40 p-5 sm:p-7 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1A1F1C] dark:text-[#F5F2EB]">
                مدیریت بازیکنان دورهمی
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
                اسامی در حافظه گوشی ذخیره می‌شوند و در هر ۳ بازی (جاسوس، پانتومیم، دُور) مشترک هستند.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm font-bold text-[#115738] dark:text-[#D4AF37]">
            <span className="tabular-nums">{activeCount} نفر حاضر در بازی</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={selectAll}
              className="underline hover:opacity-80 cursor-pointer"
            >
              انتخاب همه
            </button>
          </div>
        </div>

        {/* Add Player Form */}
        <form onSubmit={handleAddPlayer} className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="flex-1">
            <label htmlFor="new-player-input" className="sr-only">
              نام بازیکن جدید
            </label>
            <input
              id="new-player-input"
              type="text"
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="نام بازیکن جدید را بنویسید (مثلاً: امیر، نازنین...)"
              className="w-full min-h-[48px] px-4 rounded-xl bg-white dark:bg-[#0D0D0F] border border-[#E2DEC9] dark:border-[#D4AF37]/40 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#115738] dark:focus:ring-[#D4AF37]"
            />
          </div>
          <button
            type="submit"
            className="min-h-[48px] px-6 rounded-xl bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black font-bold text-sm flex items-center justify-center gap-2 hover:opacity-95 transition cursor-pointer shrink-0"
          >
            <UserPlus className="w-5 h-5" />
            <span>افزودن بازیکن</span>
          </button>
        </form>

        {errorMsg && (
          <p className="mb-4 text-xs font-bold text-red-600 dark:text-red-400">
            {errorMsg}
          </p>
        )}

        {/* Players Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
          {players.map((player, index) => (
            <div
              key={player.id}
              className={`flex items-center justify-between gap-2 p-3 rounded-2xl border transition ${
                player.isActive
                  ? 'bg-white dark:bg-[#1E1E26] border-[#115738]/40 dark:border-[#D4AF37]/50'
                  : 'bg-white/50 dark:bg-[#121216] border-stone-200 dark:border-stone-800 opacity-60'
              }`}
            >
              <div className="flex items-center gap-2.5 flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() => togglePlayerActive(player.id)}
                  aria-label={`تغییر وضعیت حضور ${player.name}`}
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#115738] dark:text-[#D4AF37] cursor-pointer"
                >
                  {player.isActive ? (
                    <CheckSquare className="w-6 h-6" />
                  ) : (
                    <Square className="w-6 h-6 text-stone-400" />
                  )}
                </button>
                <TeamEmblemSVG emblemId={player.avatarId ?? index} className="w-8 h-8 shrink-0" />
                <input
                  type="text"
                  aria-label={`ویرایش نام بازیکن ${index + 1}`}
                  value={player.name}
                  onChange={(e) => handleRenamePlayer(player.id, e.target.value)}
                  className="w-full bg-transparent text-sm font-bold text-[#1A1F1C] dark:text-[#F5F2EB] focus:outline-none focus:underline truncate"
                />
              </div>

              <button
                type="button"
                onClick={() => handleDeletePlayer(player.id)}
                aria-label={`حذف ${player.name}`}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center text-stone-400 hover:text-red-600 transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {onCloseModal && (
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={onCloseModal}
              className="w-full sm:w-auto min-h-[48px] px-8 rounded-xl bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check className="w-5 h-5" />
              <span>تأیید و بازگشت به بازی</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
