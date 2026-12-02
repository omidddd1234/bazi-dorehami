import React, { useState } from 'react';
import {
  ChevronUp,
  ChevronDown,
  Plus,
  Check,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { GameFilterType, ThemeMode, WordCategory, WordItem } from '../types';
import { SoundEngine } from '../utils/soundEngine';

interface WordsBankManagerProps {
  categories: WordCategory[];
  onChangeCategories: (updated: WordCategory[]) => void;
  theme: ThemeMode;
  onChangeTheme: (t: ThemeMode) => void;
  initialGameFilter?: GameFilterType;
  onBackToGame?: () => void;
}

export const WordsBankManager: React.FC<WordsBankManagerProps> = ({
  categories,
  onChangeCategories,
  theme,
  onChangeTheme,
  initialGameFilter = 'spy',
  onBackToGame,
}) => {
  const [activeGameFilter, setActiveGameFilter] = useState<GameFilterType>(
    initialGameFilter
  );
  const [expandedCatIds, setExpandedCatIds] = useState<string[]>([
    'spy_cat_places',
    'spy_cat_shops',
  ]);
  const [showNewCategoryModal, setShowNewCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [addingWordCatId, setAddingWordCatId] = useState<string | null>(null);
  const [newWordText, setNewWordText] = useState('');
  const [newWordDifficulty, setNewWordDifficulty] = useState<'easy' | 'medium' | 'hard' | 'proverb'>('medium');

  const filteredCategories = categories.filter((c) => c.gameType === activeGameFilter);

  const toggleExpand = (catId: string) => {
    SoundEngine.playClick();
    setExpandedCatIds((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const toggleCategoryEnabled = (catId: string) => {
    SoundEngine.playClick();
    onChangeCategories(
      categories.map((cat) =>
        cat.id === catId ? { ...cat, enabled: !cat.enabled } : cat
      )
    );
  };

  const toggleWordSelected = (catId: string, wordId: string) => {
    SoundEngine.playClick();
    onChangeCategories(
      categories.map((cat) => {
        if (cat.id !== catId) return cat;
        const nextWords = cat.words.map((w) =>
          w.id === wordId ? { ...w, selected: !w.selected } : w
        );
        const anySelected = nextWords.some((w) => w.selected);
        return {
          ...cat,
          enabled: anySelected ? cat.enabled : false,
          words: nextWords,
        };
      })
    );
  };

  const selectAllInCategory = (catId: string, selectAll: boolean) => {
    SoundEngine.playClick();
    onChangeCategories(
      categories.map((cat) => {
        if (cat.id !== catId) return cat;
        return {
          ...cat,
          enabled: selectAll ? true : false,
          words: cat.words.map((w) => ({ ...w, selected: selectAll })),
        };
      })
    );
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    SoundEngine.playSuccess();
    const newCatId = `custom_cat_${Date.now()}`;
    const newCat: WordCategory = {
      id: newCatId,
      name: trimmed,
      gameType: activeGameFilter,
      enabled: true,
      isCustom: true,
      words: [
        {
          id: `w_${Date.now()}_1`,
          text: 'مورد نمونه ۱',
          selected: true,
          isCustom: true,
        },
      ],
    };
    onChangeCategories([newCat, ...categories]);
    setExpandedCatIds((prev) => [newCatId, ...prev]);
    setNewCategoryName('');
    setShowNewCategoryModal(false);
  };

  const handleDeleteCustomCategory = (catId: string) => {
    SoundEngine.playClick();
    onChangeCategories(categories.filter((c) => c.id !== catId));
  };

  const handleAddWordToCategory = (catId: string) => {
    const trimmed = newWordText.trim();
    if (!trimmed) return;
    SoundEngine.playSuccess();
    const newWord: WordItem = {
      id: `custom_word_${Date.now()}`,
      text: trimmed,
      selected: true,
      isCustom: true,
      difficulty: activeGameFilter === 'pantomime' ? newWordDifficulty : undefined,
    };
    onChangeCategories(
      categories.map((cat) =>
        cat.id === catId
          ? { ...cat, enabled: true, words: [...cat.words, newWord] }
          : cat
      )
    );
    setNewWordText('');
    setAddingWordCatId(null);
  };

  const handleDeleteWord = (catId: string, wordId: string) => {
    SoundEngine.playClick();
    onChangeCategories(
      categories.map((cat) =>
        cat.id === catId
          ? { ...cat, words: cat.words.filter((w) => w.id !== wordId) }
          : cat
      )
    );
  };

  return (
    <div className="max-w-3xl mx-auto py-6 px-4 pb-24">
      {/* Header Title matching Screenshot 2 */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1A1F1C] dark:text-[#F5F2EB]">
            تنظیمات بازی و بانک کلمات
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
            دسته‌بندی‌ها و مواردی را که می‌توانند در بازی ظاهر شوند شخصی‌سازی کنید.
          </p>
        </div>

        {onBackToGame && (
          <button
            type="button"
            onClick={() => {
              SoundEngine.playClick();
              onBackToGame();
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <ArrowRight className="w-4 h-4" />
            <span>بازگشت به بازی</span>
          </button>
        )}
      </div>

      {/* Section 1: Appearance (ظاهر: پیش‌فرض سیستم، روشن، تیره) - Matches Screenshot 2 */}
      <div className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/30 p-5 mb-5">
        <h2 className="text-lg font-bold text-[#1A1F1C] dark:text-[#F5F2EB] mb-3">
          ظاهر
        </h2>
        <div className="space-y-2.5">
          {(
            [
              { id: 'system', label: 'پیش‌فرض سیستم' },
              { id: 'light', label: 'روشن (کرم گرم و سبز یشمی)' },
              { id: 'dark', label: 'تیره (سبک جاسوس حرفه‌ای مشکی و طلایی)' },
            ] as { id: ThemeMode; label: string }[]
          ).map((item) => {
            const isSelected = theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  SoundEngine.playClick();
                  onChangeTheme(item.id);
                }}
                className={`w-full min-h-[52px] px-4 rounded-2xl flex items-center justify-between text-sm font-bold transition cursor-pointer ${
                  isSelected
                    ? 'bg-[#EAE5D3] dark:bg-[#252530] text-[#115738] dark:text-[#D4AF37] border border-[#115738]/30 dark:border-[#D4AF37]'
                    : 'bg-white/70 dark:bg-[#1C1C24] text-stone-700 dark:text-stone-300 hover:bg-white'
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    isSelected
                      ? 'border-[#115738] dark:border-[#D4AF37]'
                      : 'border-stone-400'
                  }`}
                >
                  {isSelected && (
                    <span className="w-2.5 h-2.5 rounded-full bg-[#115738] dark:bg-[#D4AF37]" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 2: Game Content Selector (جاسوس / پانتومیم / دُور) */}
      <div className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/30 p-5 mb-5">
        <h2 className="text-lg font-bold text-[#1A1F1C] dark:text-[#F5F2EB] mb-1">
          محتوای بازی
        </h2>
        <p className="text-xs text-stone-600 dark:text-stone-400 mb-4">
          دسته‌بندی‌ها را فعال یا غیرفعال کنید و موارد هر دسته را جداگانه تنظیم کنید.
        </p>

        {/* Game Type Segmented Filter (4 Games) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-2xl bg-[#E6E2D3] dark:bg-[#0D0D0F]">
          {(
            [
              { id: 'spy', label: 'کلمات جاسوس' },
              { id: 'pantomime', label: 'کلمات پانتومیم' },
              { id: 'dowr', label: 'کلمات بازی دُور' },
              { id: 'codenames', label: 'کلمات اسم رمز' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                SoundEngine.playClick();
                setActiveGameFilter(tab.id);
              }}
              className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap truncate ${
                activeGameFilter === tab.id
                  ? 'bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black shadow-sm'
                  : 'text-stone-700 dark:text-stone-300 hover:text-black dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Section 3: Categories Header + Green "+ افزودن" Button (Matches Screenshot 2) */}
      <div className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/30 p-5 mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#1A1F1C] dark:text-[#F5F2EB]">
            دسته‌بندی‌ها
          </h2>
          <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
            بازی به‌صورت تصادفی از دسته‌بندی‌ها و موارد فعال انتخاب می‌کند.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            SoundEngine.playClick();
            setShowNewCategoryModal(true);
          }}
          className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black font-bold text-sm flex items-center gap-1.5 hover:opacity-95 transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن</span>
        </button>
      </div>

      {/* New Category Inline Modal */}
      {showNewCategoryModal && (
        <form
          onSubmit={handleAddCategory}
          className="rounded-3xl bg-white dark:bg-[#1E1E26] border-2 border-[#115738] dark:border-[#D4AF37] p-5 mb-5 shadow-md"
        >
          <h3 className="text-base font-bold mb-3">
            ساخت دسته‌بندی جدید برای{' '}
            {activeGameFilter === 'spy'
              ? 'بازی جاسوس'
              : activeGameFilter === 'pantomime'
              ? 'پانتومیم'
              : activeGameFilter === 'dowr'
              ? 'بازی دُور'
              : 'بازی اسم رمز'}
          </h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="نام دسته‌بندی (مثلاً: اصطلاحات فوتبالی، فامیل‌های ما...)"
              className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#F6F4EC] dark:bg-[#0D0D0F] border border-stone-300 dark:border-stone-700 text-sm font-medium focus:outline-none"
              autoFocus
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="min-h-[46px] px-5 rounded-xl bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black text-sm font-bold cursor-pointer"
              >
                ثبت دسته
              </button>
              <button
                type="button"
                onClick={() => setShowNewCategoryModal(false)}
                className="min-h-[46px] px-4 rounded-xl bg-stone-200 dark:bg-stone-800 text-sm font-bold cursor-pointer"
              >
                انصراف
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Categories Accordion List (Matches Screenshots 1, 2, 4) */}
      <div className="space-y-4">
        {filteredCategories.map((cat) => {
          const isExpanded = expandedCatIds.includes(cat.id);
          const totalWords = cat.words.length;
          const selectedCount = cat.words.filter((w) => w.selected).length;
          const allSelected = selectedCount === totalWords && totalWords > 0;
          const noneSelected = selectedCount === 0;

          return (
            <div
              key={cat.id}
              className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/30 p-5 transition"
            >
              {/* Top Row: Category Name + Counter + Expand Chevron on Right, Toggle Switch on Left */}
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggleExpand(cat.id)}
                  className="flex items-center gap-3 text-right flex-1 cursor-pointer"
                  aria-expanded={isExpanded}
                >
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-stone-600 dark:text-stone-300 shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-stone-600 dark:text-stone-300 shrink-0" />
                  )}
                  <div>
                    <div className="text-base sm:text-lg font-bold text-[#1A1F1C] dark:text-[#F5F2EB]">
                      {cat.name}
                    </div>
                    <div className="text-xs text-stone-500 dark:text-stone-400 tabular-nums mt-0.5">
                      {selectedCount} از {totalWords} انتخاب شده
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-2">
                  {cat.isCustom && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCustomCategory(cat.id)}
                      aria-label={`حذف دسته‌بندی ${cat.name}`}
                      className="p-2 text-stone-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  {/* Pill Toggle Switch matching Screenshot 1 & 4 */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={cat.enabled}
                    aria-label={`فعال‌سازی دسته‌بندی ${cat.name}`}
                    onClick={() => toggleCategoryEnabled(cat.id)}
                    className={`w-14 h-8 rounded-full p-1 transition-colors flex items-center cursor-pointer ${
                      cat.enabled
                        ? 'bg-[#115738] dark:bg-[#D4AF37] justify-end'
                        : 'bg-stone-300 dark:bg-stone-700 justify-start'
                    }`}
                  >
                    <span className="w-6 h-6 rounded-full bg-white shadow-md block" />
                  </button>
                </div>
              </div>

              {/* Expanded Accordion Content */}
              {isExpanded && (
                <div className="mt-5 pt-4 border-t border-stone-200/80 dark:border-stone-800">
                  {/* Select All / Deselect All Buttons (Matches Screenshot 1) */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <button
                      type="button"
                      disabled={allSelected}
                      onClick={() => selectAllInCategory(cat.id, true)}
                      className={`min-h-[44px] rounded-2xl border text-xs sm:text-sm font-bold transition cursor-pointer ${
                        allSelected
                          ? 'border-stone-200 dark:border-stone-800 text-stone-400 dark:text-stone-600 cursor-not-allowed'
                          : 'border-stone-300 dark:border-stone-600 bg-white/60 dark:bg-[#1F1F29] text-stone-800 dark:text-stone-200 hover:bg-white'
                      }`}
                    >
                      انتخاب همه
                    </button>
                    <button
                      type="button"
                      disabled={noneSelected}
                      onClick={() => selectAllInCategory(cat.id, false)}
                      className={`min-h-[44px] rounded-2xl border text-xs sm:text-sm font-bold transition cursor-pointer ${
                        noneSelected
                          ? 'border-stone-200 dark:border-stone-800 text-stone-400 dark:text-stone-600 cursor-not-allowed'
                          : 'border-stone-300 dark:border-stone-600 bg-white/60 dark:bg-[#1F1F29] text-stone-800 dark:text-stone-200 hover:bg-white'
                      }`}
                    >
                      حذف انتخاب همه
                    </button>
                  </div>

                  {/* Words List with Green Checkboxes */}
                  <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                    {cat.words.map((word) => (
                      <div
                        key={word.id}
                        onClick={() => toggleWordSelected(cat.id, word.id)}
                        className="min-h-[52px] px-4 rounded-2xl bg-white dark:bg-[#1E1E27] border border-stone-200/60 dark:border-stone-800 flex items-center justify-between gap-3 cursor-pointer hover:border-[#115738]/40 dark:hover:border-[#D4AF37]/50 transition"
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-6 h-6 rounded-md flex items-center justify-center transition ${
                              word.selected
                                ? 'bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black'
                                : 'border-2 border-stone-300 dark:border-stone-600'
                            }`}
                          >
                            {word.selected && <Check className="w-4 h-4 stroke-[3]" />}
                          </div>
                          <span className="text-sm sm:text-base font-bold text-[#1A1F1C] dark:text-[#F5F2EB]">
                            {word.text}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {word.difficulty && (
                            <span className="text-xs text-stone-500 dark:text-stone-400">
                              {word.difficulty === 'easy'
                                ? 'آسان'
                                : word.difficulty === 'medium'
                                ? 'متوسط'
                                : word.difficulty === 'hard'
                                ? 'سخت'
                                : 'ضرب‌المثل'}
                            </span>
                          )}
                          {word.isCustom && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteWord(cat.id, word.id);
                              }}
                              aria-label={`حذف ${word.text}`}
                              className="p-1.5 text-stone-400 hover:text-red-500"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* "+ افزودن مورد" Button at bottom of category (Matches Screenshot 1) */}
                  {addingWordCatId === cat.id ? (
                    <div className="mt-3 p-3 rounded-2xl bg-white dark:bg-[#1E1E27] border border-[#115738] dark:border-[#D4AF37] space-y-3">
                      <input
                        type="text"
                        value={newWordText}
                        onChange={(e) => setNewWordText(e.target.value)}
                        placeholder="کلمه یا عبارت جدید را بنویسید..."
                        className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F4EC] dark:bg-[#0D0D0F] text-sm font-medium focus:outline-none"
                        autoFocus
                      />
                      {activeGameFilter === 'pantomime' && (
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-bold">سطح سختی:</span>
                          {(
                            [
                              { id: 'easy', label: 'آسان (۲ امتیاز)' },
                              { id: 'medium', label: 'متوسط (۴ امتیاز)' },
                              { id: 'hard', label: 'سخت (۶ امتیاز)' },
                              { id: 'proverb', label: 'ضرب‌المثل (۱۰ امتیاز)' },
                            ] as const
                          ).map((d) => (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => setNewWordDifficulty(d.id)}
                              className={`px-2.5 py-1.5 rounded-lg font-bold cursor-pointer ${
                                newWordDifficulty === d.id
                                  ? 'bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black'
                                  : 'bg-stone-200 dark:bg-stone-800'
                              }`}
                            >
                              {d.label}
                            </button>
                          ))}
                        </div>
                      )}
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddWordToCategory(cat.id)}
                          className="min-h-[42px] px-5 rounded-xl bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black text-xs font-bold cursor-pointer"
                        >
                          افزودن به لیست
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAddingWordCatId(null);
                            setNewWordText('');
                          }}
                          className="min-h-[42px] px-4 rounded-xl bg-stone-200 dark:bg-stone-800 text-xs font-bold cursor-pointer"
                        >
                          لغو
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playClick();
                        setAddingWordCatId(cat.id);
                      }}
                      className="mt-3 w-full min-h-[48px] rounded-2xl border border-stone-300 dark:border-stone-700 bg-white/50 dark:bg-[#1B1B22] hover:bg-white text-stone-700 dark:text-stone-300 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>افزودن مورد</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Return Button matching Screenshot 4 */}
      {onBackToGame && (
        <div className="mt-8">
          <button
            type="button"
            onClick={() => {
              SoundEngine.playClick();
              onBackToGame();
            }}
            className="w-full min-h-[52px] rounded-2xl border border-stone-300 dark:border-[#D4AF37]/50 bg-white dark:bg-[#16161D] text-stone-800 dark:text-[#F5F2EB] font-bold text-sm hover:bg-stone-100 transition cursor-pointer"
          >
            بازگشت به منوی اصلی
          </button>
        </div>
      )}
    </div>
  );
};
