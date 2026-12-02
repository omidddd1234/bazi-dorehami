import { AssignedPlayerRole, CodenamesCard, CodenamesCardRole, Player, SpyRole, WordCategory } from '../types';

/**
 * Standard formula for automatic spy count based on player count:
 * 3-5 players: 1 spy
 * 6-8 players: 2 spies
 * 9-12 players: 3 spies
 * 13+ players: Math.floor(playerCount / 4)
 */
export function calculateStandardSpyCount(playerCount: number): number {
  if (playerCount <= 5) return 1;
  if (playerCount <= 8) return 2;
  if (playerCount <= 12) return 3;
  return Math.max(3, Math.floor(playerCount / 4));
}

/**
 * Counts words in a Persian/English phrase accurately for Pantomime clue display.
 */
export function countWordsInPhrase(phrase: string): number {
  const trimmed = phrase.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/**
 * Calculates Pantomime round score including optional saved-time bonus
 * (1 bonus point per full 30 seconds remaining).
 */
export function calculatePantomimeScore(
  basePoints: number,
  remainingSeconds: number,
  includeTimeBonus: boolean
): { total: number; bonus: number } {
  const bonus = includeTimeBonus && remainingSeconds >= 30 ? Math.floor(remainingSeconds / 30) : 0;
  return {
    total: basePoints + bonus,
    bonus,
  };
}

/**
 * Picks a non-repeating word from active categories using usedWordsHistory.
 * If all available words have been used, resets the history automatically.
 */
export function pickNonRepeatingWord(
  categories: WordCategory[],
  usedHistory: string[],
  randomFn: () => number = Math.random
): {
  word: string;
  similarWord: string;
  categoryName: string;
  updatedHistory: string[];
} {
  const enabledCategories = categories.filter(
    (c) => c.enabled && c.words.some((w) => w.selected)
  );

  const pool: { word: string; categoryName: string; categoryWords: string[] }[] = [];
  for (const cat of enabledCategories) {
    const selectedWords = cat.words.filter((w) => w.selected).map((w) => w.text);
    for (const w of selectedWords) {
      pool.push({
        word: w,
        categoryName: cat.name,
        categoryWords: selectedWords,
      });
    }
  }

  if (pool.length === 0) {
    return {
      word: 'بیمارستان',
      similarWord: 'درمانگاه',
      categoryName: 'مکان‌ها و مراکز',
      updatedHistory: usedHistory,
    };
  }

  const usedSet = new Set(usedHistory);
  let availablePool = pool.filter((item) => !usedSet.has(item.word));
  let nextHistory = [...usedHistory];

  if (availablePool.length === 0) {
    availablePool = pool;
    nextHistory = [];
  }

  const chosenIndex = Math.floor(randomFn() * availablePool.length);
  const chosen = availablePool[chosenIndex];
  nextHistory.push(chosen.word);

  // Pick a distinct similar word from the same category for the 'tabar' (Axe) role
  const siblings = chosen.categoryWords.filter((w) => w !== chosen.word);
  const similarWord =
    siblings.length > 0
      ? siblings[Math.floor(randomFn() * siblings.length)]
      : chosen.word + ' مرکزی';

  return {
    word: chosen.word,
    similarWord,
    categoryName: chosen.categoryName,
    updatedHistory: nextHistory,
  };
}

/**
 * Distributes roles among active players for Spy Game (Classic or Pro mode)
 * and computes private cross-role intelligence (e.g., Spy Boss sees spies,
 * Tabarkesh sees Tabar and wrong word, Zendanbanan see each other, Harley sees Joker).
 */
export function distributeSpyRoles(params: {
  players: Player[];
  spyCount: number;
  mode: 'classic' | 'pro';
  enabledRoleIds: string[];
  allRoles: SpyRole[];
  secretWord: string;
  similarWord: string;
  categoryName: string;
  randomFn?: () => number;
}): AssignedPlayerRole[] {
  const {
    players,
    spyCount,
    mode,
    enabledRoleIds,
    allRoles,
    secretWord,
    similarWord,
    categoryName,
    randomFn = Math.random,
  } = params;

  const n = players.length;
  const clampedSpies = Math.max(1, Math.min(spyCount, Math.max(1, n - 1)));

  const roleMap = new Map<string, SpyRole>();
  allRoles.forEach((r) => roleMap.set(r.id, r));

  const normalCitizen = roleMap.get('citizen_normal')!;
  const normalSpy = roleMap.get('spy_normal')!;

  const deck: SpyRole[] = [];

  if (mode === 'classic') {
    for (let i = 0; i < clampedSpies; i++) deck.push(normalSpy);
    while (deck.length < n) deck.push(normalCitizen);
  } else {
    // Pro mode: build spy team, independent team, and citizen team based on enabledRoleIds
    const enabledSet = new Set(enabledRoleIds);
    const specialSpies = allRoles.filter(
      (r) => r.team === 'spy' && r.id !== 'spy_normal' && enabledSet.has(r.id) && n >= r.minPlayers
    );
    const independents = allRoles.filter(
      (r) => r.team === 'independent' && enabledSet.has(r.id) && n >= r.minPlayers
    );
    const specialCitizens = allRoles.filter(
      (r) => r.team === 'citizen' && r.id !== 'citizen_normal' && enabledSet.has(r.id) && n >= r.minPlayers
    );

    // If Tabarkesh is enabled, ensure Tabar is also included if possible
    const hasTabarkesh = specialSpies.some((r) => r.id === 'spy_tabarkesh');
    const hasHarley = independents.some((r) => r.id === 'ind_harley');

    // Fill spy slots
    let spySlotsFilled = 0;
    for (const sp of specialSpies) {
      if (spySlotsFilled < clampedSpies) {
        deck.push(sp);
        spySlotsFilled++;
      }
    }
    while (spySlotsFilled < clampedSpies) {
      deck.push(normalSpy);
      spySlotsFilled++;
    }

    // Fill independent slots (max 1 for <=5 players, max 2 for 6+ players)
    const maxInd = n >= 6 ? 2 : n >= 4 ? 1 : 0;
    let indFilled = 0;
    if (hasHarley && maxInd >= 2) {
      const joker = roleMap.get('ind_joker');
      const harley = roleMap.get('ind_harley');
      if (joker && harley && deck.length + 2 < n) {
        deck.push(joker, harley);
        indFilled += 2;
      }
    }
    for (const ind of independents) {
      if (indFilled >= maxInd || deck.length >= n - 1) break;
      if (deck.some((r) => r.id === ind.id)) continue;
      deck.push(ind);
      indFilled++;
    }

    // Fill citizen slots
    if (hasTabarkesh && !deck.some((r) => r.id === 'citizen_tabar') && deck.length < n) {
      const tabarRole = roleMap.get('citizen_tabar');
      if (tabarRole) deck.push(tabarRole);
    }

    for (const cit of specialCitizens) {
      if (deck.length >= n) break;
      if (deck.some((r) => r.id === cit.id)) continue;
      if (cit.id === 'citizen_zendanbanan') {
        // Jailers come in a pair of 2
        if (deck.length + 2 <= n) {
          deck.push(cit, cit);
        }
        continue;
      }
      deck.push(cit);
    }

    while (deck.length < n) {
      deck.push(normalCitizen);
    }
  }

  // Shuffle deck using Fisher-Yates
  const shuffledDeck = [...deck];
  for (let i = shuffledDeck.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    [shuffledDeck[i], shuffledDeck[j]] = [shuffledDeck[j], shuffledDeck[i]];
  }

  // First pass assignment
  const assignments: AssignedPlayerRole[] = players.map((p, idx) => {
    const role = shuffledDeck[idx];
    let displayWord = '';
    if (role.hasWordAccess === 'yes') {
      displayWord = secretWord;
    } else if (role.hasWordAccess === 'wrong') {
      displayWord = similarWord;
    } else if (role.hasWordAccess === 'category') {
      displayWord = `دسته‌بندی: ${categoryName}`;
    } else {
      displayWord = 'شما کلمه رمز را ندارید!';
    }

    return {
      playerId: p.id,
      playerName: p.name,
      role,
      seen: false,
      secretWord,
      displayWord,
      extraInfo: '',
      isEliminated: false,
    };
  });

  // Second pass: populate cross-role intelligence
  const knownSpiesForBoss = assignments
    .filter((a) => a.role.team === 'spy' && a.role.id !== 'spy_khaen' && a.role.id !== 'spy_nofoozi')
    .map((a) => a.playerName);
  const hambandPlayers = assignments.filter((a) => a.role.id === 'spy_hamband');
  const tabarPlayer = assignments.find((a) => a.role.id === 'citizen_tabar');
  const jokerPlayer = assignments.find((a) => a.role.id === 'ind_joker');
  const zendanbananPlayers = assignments.filter((a) => a.role.id === 'citizen_zendanbanan');

  // For Detective (کارآگاه): list of dangerous players (spies except khaen/nofoozi, independents except motaham) + tabar
  const karagahSuspects = assignments
    .filter(
      (a) =>
        (a.role.team === 'spy' && a.role.id !== 'spy_khaen' && a.role.id !== 'spy_nofoozi') ||
        (a.role.team === 'independent' && a.role.id !== 'ind_motaham') ||
        a.role.id === 'citizen_tabar'
    )
    .map((a) => a.playerName);

  const cleanWord = secretWord.trim();
  const firstChar = cleanWord.charAt(0) || 'الف';
  const lastChar = cleanWord.charAt(cleanWord.length - 1) || 'ی';

  return assignments.map((a, idx) => {
    let extraInfo = '';
    let displayWord = a.displayWord;

    if (a.role.id === 'citizen_mohaghegh') {
      // Researcher sees BOTH words in deterministic order based on index parity without knowing which is real
      const pair = idx % 2 === 0 ? `«${secretWord}» یا «${similarWord}»` : `«${similarWord}» یا «${secretWord}»`;
      displayWord = pair;
      extraInfo = 'یکی از این دو کلمه، کلمه رمز اصلی و دیگری کلمه اشتباهی است!';
    } else if (a.role.id === 'spy_daghal') {
      const showFirst = idx % 2 === 0;
      displayWord = showFirst ? `حرف اول کلمه رمز: «${firstChar}»` : `حرف آخر کلمه رمز: «${lastChar}»`;
      extraInfo = 'از این سرنخ برای نزدیک شدن به کلمه رمز اصلی و فریب شهروندان استفاده کنید.';
    } else if (a.role.id === 'spy_boss') {
      const otherSpies = knownSpiesForBoss.filter((name) => name !== a.playerName);
      extraInfo =
        otherSpies.length > 0
          ? `هم‌تیمی‌های جاسوس شما (به‌جز خائن و نفوذی): ${otherSpies.join('، ')}`
          : 'شما تنها جاسوس شناخته‌شده این دور هستید.';
    } else if (a.role.id === 'spy_hamband') {
      const otherHambands = hambandPlayers.filter((h) => h.playerId !== a.playerId).map((h) => h.playerName);
      const fallbackSpies = knownSpiesForBoss.filter((name) => name !== a.playerName);
      extraInfo =
        otherHambands.length > 0
          ? `هم‌بند هم‌تیمی شما در گروه جاسوس: «${otherHambands.join('، ')}»`
          : fallbackSpies.length > 0
            ? `هم‌تیمی جاسوس هم‌بند شما: «${fallbackSpies[0]}»`
            : 'در این دست هم‌بند دیگری حضور ندارد.';
    } else if (a.role.id === 'spy_tabarkesh') {
      extraInfo = tabarPlayer
        ? `بازیکن دارای نقش تبر: «${tabarPlayer.playerName}» | کلمه اشتباهی تبر: «${similarWord}»`
        : `کلمه اشتباهی در نظر گرفته شده: «${similarWord}»`;
    } else if (a.role.id === 'citizen_karagah') {
      extraInfo =
        karagahSuspects.length > 0
          ? `فهرست مظنونان خطرناک و تبر (بدون تفکیک نقش): ${karagahSuspects.join('، ')}`
          : 'مظنون آشکاری در فهرست استعلام شما وجود ندارد (مراقب خائن و نفوذی باشید).';
    } else if (a.role.id === 'citizen_zendanbanan') {
      const partner = zendanbananPlayers.find((z) => z.playerId !== a.playerId);
      extraInfo = partner
        ? `زندانبان همکار شما (شهروند مطمئن): «${partner.playerName}»`
        : 'شما تنها زندانبان در بازی هستید.';
    } else if (a.role.id === 'ind_harley') {
      extraInfo = jokerPlayer
        ? `بازیکن دارای نقش جوکر: «${jokerPlayer.playerName}» (باید کاری کنید با رأی مردم حذف شود)`
        : 'نقش جوکر در این دست حضور ندارد؛ هدف شما بقا تا ۳ نفر آخر است.';
    } else if (a.role.id === 'citizen_bazjoo') {
      extraInfo = 'نقش شما آشکار است! در ابتدای بازی خود را معرفی کنید و ترتیب پرسش‌ها را مدیریت نمایید.';
    } else if (a.role.id === 'citizen_tabar') {
      extraInfo = 'شما به عنوان شهروند کلمه رمز بالا را دریافت کرده‌اید (دقت کنید آیا کلمه شما اصلی است یا نقش تبر دارید!).';
    }
    return {
      ...a,
      displayWord,
      extraInfo,
    };
  });
}

/**
 * Arranges players into 2-person teams and generates an interleaved circular seating order
 * for the Dowr game so that teammates sit directly across from each other and next to opponents.
 */
export function buildDowrCircularSeating(players: Player[]): {
  teams: {
    id: string;
    name: string;
    colorHex: string;
    colorClass: string;
    player1Name: string;
    player2Name: string;
  }[];
  circularSeats: {
    seatIndex: number;
    playerName: string;
    teamId: string;
    teamName: string;
    colorHex: string;
    partnerName: string;
  }[];
} {
  const palette = [
    { name: 'تیم یاقوت (قرمز)', hex: '#DC2626', cls: 'bg-red-600 text-white' },
    { name: 'تیم زمرد (سبز)', hex: '#115738', cls: 'bg-emerald-800 text-white' },
    { name: 'تیم طلایی (کهربا)', hex: '#D97706', cls: 'bg-amber-600 text-white' },
    { name: 'تیم فیروزه (آبی)', hex: '#0284C7', cls: 'bg-sky-600 text-white' },
    { name: 'تیم ارغوان (بنفش)', hex: '#7C3AED', cls: 'bg-violet-600 text-white' },
    { name: 'تیم مرجان (نارنجی)', hex: '#EA580C', cls: 'bg-orange-600 text-white' },
  ];

  const active = players.length >= 2 ? players : [
    { id: '1', name: 'بازیکن ۱', isActive: true, avatarId: 0 },
    { id: '2', name: 'بازیکن ۲', isActive: true, avatarId: 1 },
    { id: '3', name: 'بازیکن ۳', isActive: true, avatarId: 2 },
    { id: '4', name: 'بازیکن ۴', isActive: true, avatarId: 3 },
  ];

  // Pair up into 2-person teams (if odd number, pair last player with an extra slot)
  const evenList = [...active];
  if (evenList.length % 2 !== 0) {
    evenList.push({
      id: 'extra_partner',
      name: `هم‌تیمی ${evenList.length + 1}`,
      isActive: true,
      avatarId: 0,
    });
  }

  const numTeams = evenList.length / 2;
  const teams = [];
  for (let i = 0; i < numTeams; i++) {
    const p1 = evenList[i * 2];
    const p2 = evenList[i * 2 + 1];
    const color = palette[i % palette.length];
    teams.push({
      id: `dowr_team_${i + 1}`,
      name: color.name,
      colorHex: color.hex,
      colorClass: color.cls,
      player1Name: p1.name,
      player2Name: p2.name,
    });
  }

  // Interleave around the table: first all player1s of each team, then all player2s of each team
  // That way seat i and seat (i + numTeams) are directly opposite (180 degrees apart)!
  const firstHalf = teams.map((t) => ({
    playerName: t.player1Name,
    teamId: t.id,
    teamName: t.name,
    colorHex: t.colorHex,
    partnerName: t.player2Name,
  }));
  const secondHalf = teams.map((t) => ({
    playerName: t.player2Name,
    teamId: t.id,
    teamName: t.name,
    colorHex: t.colorHex,
    partnerName: t.player1Name,
  }));

  const combined = [...firstHalf, ...secondHalf];
  const circularSeats = combined.map((seat, idx) => ({
    ...seat,
    seatIndex: idx,
  }));

  return { teams, circularSeats };
}

/**
 * Converts Persian/Arabic digits in a string to standard English digits.
 */
export function normalizePersianDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .trim();
}

/**
 * Mulberry32 deterministic PRNG for 100% offline 2-phone Seed Sync in Codenames.
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Converts an arbitrary seed string (e.g., "4829" or "۴۸۲۹") into a deterministic 32-bit unsigned integer.
 */
export function seedStringToNumber(seedCode: string): number {
  const clean = normalizePersianDigits(seedCode) || '1404';
  let hash = 2166136261 >>> 0;
  for (let i = 0; i < clean.length; i++) {
    hash ^= clean.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Generates a deterministic 5x5 (25 cards) or 5x4 (20 cards) Codenames board from a Seed Code, word pool,
 * and optional 220 Codenames: Pictures pool.
 * Guarantees Phone 1 (Table) and Phone 2 (Spymaster) generate the exact same cards,
 * starting team, and role distribution 100% offline.
 */
export function generateCodenamesBoardFromSeed(
  seedCode: string,
  wordPool: string[],
  mode: 'standard' | 'duet' = 'standard',
  options?: {
    gridSize?: '5x5' | '5x4';
    deckType?: 'words' | 'pictures' | 'mixed';
    startingTeamOption?: 'random' | 'blue' | 'red';
    picturesPool?: {
      id: number;
      code: string;
      category_fa: string;
      title_fa: string;
      subject_en: string;
    }[];
  }
): {
  cards: CodenamesCard[];
  startingTeam: 'red' | 'blue' | 'green';
  normalizedSeed: string;
  gridSize: '5x5' | '5x4';
  deckType: 'words' | 'pictures' | 'mixed';
} {
  const gridSize = options?.gridSize || '5x5';
  const deckType = options?.deckType || 'words';
  const startingTeamOption = options?.startingTeamOption || 'random';
  const totalCards = gridSize === '5x4' ? 20 : 25;

  const normalizedSeed = normalizePersianDigits(seedCode) || '4829';
  const rng = mulberry32(
    seedStringToNumber(`${normalizedSeed}_${mode}_${gridSize}_${deckType}_${startingTeamOption}`)
  );

  // Ensure at least 25 unique words exist
  const uniquePool = Array.from(new Set(wordPool.map((w) => w.trim()).filter(Boolean)));
  const fallbackWords = [
    'شیر', 'بار', 'تاج', 'مهر', 'سنگ', 'برق', 'کلید', 'پل', 'چشمه', 'پرده',
    'شاه', 'برگ', 'موج', 'حلقه', 'دست', 'راه', 'ترازو', 'قلب', 'ماه', 'ستاره',
    'آتش', 'سایه', 'قفل', 'چرخ', 'تیر', 'کمان', 'شانه', 'ساعت', 'زنگ', 'چشم',
  ];
  for (const fw of fallbackWords) {
    if (uniquePool.length >= 25) break;
    if (!uniquePool.includes(fw)) uniquePool.push(fw);
  }

  // Determine starting team deterministically
  let startingTeam: 'red' | 'blue' | 'green';
  if (mode === 'duet') {
    startingTeam = 'green';
  } else if (startingTeamOption === 'blue') {
    startingTeam = 'blue';
  } else if (startingTeamOption === 'red') {
    startingTeam = 'red';
  } else {
    startingTeam = rng() < 0.5 ? 'red' : 'blue';
  }

  // Deterministically shuffle a copy of uniquePool to pick words
  const shuffledWords = [...uniquePool];
  for (let i = shuffledWords.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffledWords[i], shuffledWords[j]] = [shuffledWords[j], shuffledWords[i]];
  }
  const selectedWords = shuffledWords.slice(0, totalCards);

  // Deterministically shuffle picture cards if provided
  const rawPictures = options?.picturesPool && options.picturesPool.length >= totalCards
    ? [...options.picturesPool]
    : [];
  for (let i = rawPictures.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [rawPictures[i], rawPictures[j]] = [rawPictures[j], rawPictures[i]];
  }
  const selectedPictures = rawPictures.slice(0, totalCards);

  // Build role distribution (25 cards for 5x5, or 20 cards for 5x4)
  const roles: CodenamesCardRole[] = [];
  if (mode === 'duet') {
    if (gridSize === '5x4') {
      // 5x4 Duet (20 cards): 12 Green Agents, 5 Neutral Citizens, 3 Assassins
      for (let i = 0; i < 12; i++) roles.push('green');
      for (let i = 0; i < 5; i++) roles.push('neutral');
      for (let i = 0; i < 3; i++) roles.push('assassin');
    } else {
      // 5x5 Codenames Duet (25 cards): 15 Green Agents, 7 Neutral Citizens, 3 Assassins
      for (let i = 0; i < 15; i++) roles.push('green');
      for (let i = 0; i < 7; i++) roles.push('neutral');
      for (let i = 0; i < 3; i++) roles.push('assassin');
    }
  } else {
    const secondTeam: CodenamesCardRole = startingTeam === 'red' ? 'blue' : 'red';
    if (gridSize === '5x4') {
      // Official Codenames: Pictures 5x4 Grid (20 cards):
      // 8 Starting Team, 7 Second Team, 4 Neutral Citizens (Bystanders), 1 Black Assassin
      for (let i = 0; i < 8; i++) roles.push(startingTeam);
      for (let i = 0; i < 7; i++) roles.push(secondTeam);
      for (let i = 0; i < 4; i++) roles.push('neutral');
      roles.push('assassin');
    } else {
      // Standard Codenames 5x5 Grid (25 cards):
      // 9 Starting Team, 8 Second Team, 7 Neutral Citizens, 1 Black Assassin
      for (let i = 0; i < 9; i++) roles.push(startingTeam);
      for (let i = 0; i < 8; i++) roles.push(secondTeam);
      for (let i = 0; i < 7; i++) roles.push('neutral');
      roles.push('assassin');
    }
  }

  // Shuffle the roles deterministically
  for (let i = roles.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [roles[i], roles[j]] = [roles[j], roles[i]];
  }

  const cards: CodenamesCard[] = Array.from({ length: totalCards }, (_, index) => {
    const usePicture =
      selectedPictures.length === totalCards &&
      (deckType === 'pictures' || (deckType === 'mixed' && index % 2 === 0));
    const pic = usePicture ? selectedPictures[index] : undefined;
    const coverVariant = Math.floor(rng() * 4);

    return {
      index,
      word: pic ? pic.title_fa : selectedWords[index],
      role: roles[index],
      revealed: false,
      cardType: usePicture ? 'picture' : 'word',
      pictureId: pic?.id,
      pictureTitleFa: pic?.title_fa,
      pictureCategoryFa: pic?.category_fa,
      pictureSubjectEn: pic?.subject_en,
      coverVariant,
    };
  });

  return {
    cards,
    startingTeam,
    normalizedSeed,
    gridSize,
    deckType,
  };
}

/**
 * Validates a Spymaster's clue according to official Codenames rules:
 * 1. Must be non-empty.
 * 2. Must be a single word (or recognized hyphenated/ZWNJ compound, without spaces).
 * 3. Must not be identical to or a direct substring/superstring of any unrevealed word on the board.
 */
export function validateCodenamesClue(
  clueWord: string,
  unrevealedBoardWords: string[]
): { valid: boolean; reason?: string } {
  const trimmed = clueWord.trim();
  if (!trimmed) {
    return { valid: false, reason: 'لطفاً یک کلمه به عنوان سرنخ وارد کنید.' };
  }

  if (/\s+/.test(trimmed)) {
    return {
      valid: false,
      reason: 'طبق قانون اسم رمز، سرنخ سرگروه فقط باید «یک کلمه» باشد (بدون فاصله).',
    };
  }

  for (const boardWord of unrevealedBoardWords) {
    const bw = boardWord.trim();
    if (!bw) continue;
    if (trimmed === bw) {
      return {
        valid: false,
        reason: `خطا! کلمه «${bw}» هم‌اکنون روی زمین بازی قرار دارد و نمی‌تواند سرنخ باشد.`,
      };
    }
    if (bw.length >= 3 && trimmed.length >= 3 && (trimmed.includes(bw) || bw.includes(trimmed))) {
      return {
        valid: false,
        reason: `سرنخ «${trimmed}» هم‌ریشه یا شامل کلمه «${bw}» روی میز است و مجاز نیست!`,
      };
    }
  }

  return { valid: true };
}

