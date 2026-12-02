import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateStandardSpyCount,
  countWordsInPhrase,
  calculatePantomimeScore,
  pickNonRepeatingWord,
  distributeSpyRoles,
  buildDowrCircularSeating,
  generateCodenamesBoardFromSeed,
  validateCodenamesClue,
} from './gameLogic';
import { Player, SpyRole, WordCategory } from '../types';
import { CANONICAL_CODENAMES_WORDS } from '../data/wordsDatabase';

test('calculateStandardSpyCount follows standard party balance formula', () => {
  assert.equal(calculateStandardSpyCount(3), 1);
  assert.equal(calculateStandardSpyCount(5), 1);
  assert.equal(calculateStandardSpyCount(6), 2);
  assert.equal(calculateStandardSpyCount(8), 2);
  assert.equal(calculateStandardSpyCount(9), 3);
  assert.equal(calculateStandardSpyCount(12), 3);
  assert.equal(calculateStandardSpyCount(16), 4);
});

test('countWordsInPhrase counts Persian words accurately', () => {
  assert.equal(countWordsInPhrase('مرغ همسایه غازه'), 3);
  assert.equal(countWordsInPhrase('  سوسک بالدار در دستشویی  '), 4);
  assert.equal(countWordsInPhrase('بیمارستان'), 1);
});

test('calculatePantomimeScore awards 1 bonus point per 30s saved when enabled', () => {
  const res1 = calculatePantomimeScore(6, 65, true);
  assert.equal(res1.bonus, 2);
  assert.equal(res1.total, 8);

  const res2 = calculatePantomimeScore(4, 25, true);
  assert.equal(res2.bonus, 0);
  assert.equal(res2.total, 4);

  const res3 = calculatePantomimeScore(6, 90, false);
  assert.equal(res3.bonus, 0);
  assert.equal(res3.total, 6);
});

test('pickNonRepeatingWord never repeats words until category pool is exhausted', () => {
  const categories: WordCategory[] = [
    {
      id: 'cat1',
      name: 'تست',
      gameType: 'spy',
      enabled: true,
      words: [
        { id: 'w1', text: 'کلمه اول', selected: true },
        { id: 'w2', text: 'کلمه دوم', selected: true },
      ],
    },
  ];

  const first = pickNonRepeatingWord(categories, [], () => 0);
  assert.equal(first.word, 'کلمه اول');
  assert.equal(first.similarWord, 'کلمه دوم');
  assert.deepEqual(first.updatedHistory, ['کلمه اول']);

  const second = pickNonRepeatingWord(categories, first.updatedHistory, () => 0);
  assert.equal(second.word, 'کلمه دوم');
  assert.equal(second.similarWord, 'کلمه اول');
  assert.deepEqual(second.updatedHistory, ['کلمه اول', 'کلمه دوم']);

  // Third pick resets history automatically when all words used
  const third = pickNonRepeatingWord(categories, second.updatedHistory, () => 0);
  assert.equal(third.word, 'کلمه اول');
  assert.deepEqual(third.updatedHistory, ['کلمه اول']);
});

test('distributeSpyRoles assigns exact spy count and cross-role intelligence', () => {
  const players: Player[] = [
    { id: 'p1', name: 'علی', isActive: true, avatarId: 0 },
    { id: 'p2', name: 'سارا', isActive: true, avatarId: 1 },
    { id: 'p3', name: 'محمد', isActive: true, avatarId: 2 },
    { id: 'p4', name: 'نگار', isActive: true, avatarId: 3 },
  ];
  const roles: SpyRole[] = [
    {
      id: 'citizen_normal',
      name: 'شهروند عادی',
      team: 'citizen',
      teamLabel: 'تیم شهروند',
      isSecret: true,
      isSecretLabel: 'بله',
      hasWordAccess: 'yes',
      wordAccessLabel: 'دارد',
      ability: 'ندارد',
      goal: 'پیدا کردن جاسوس',
      playStyle: [],
      winCondition: [],
      exceptions: [],
      interactions: [],
      allowedScenarios: ['کلاسیک'],
      minPlayers: 3,
    },
    {
      id: 'spy_normal',
      name: 'جاسوس عادی',
      team: 'spy',
      teamLabel: 'تیم جاسوس',
      isSecret: true,
      isSecretLabel: 'بله',
      hasWordAccess: 'no',
      wordAccessLabel: 'ندارد',
      ability: 'ندارد',
      goal: 'حدس کلمه',
      playStyle: [],
      winCondition: [],
      exceptions: [],
      interactions: [],
      allowedScenarios: ['کلاسیک'],
      minPlayers: 3,
    },
  ];

  const assigned = distributeSpyRoles({
    players,
    spyCount: 1,
    mode: 'classic',
    enabledRoleIds: [],
    allRoles: roles,
    secretWord: 'فرودگاه',
    similarWord: 'ایستگاه قطار',
    categoryName: 'سفر',
  });

  assert.equal(assigned.length, 4);
  const spies = assigned.filter((a) => a.role.team === 'spy');
  const citizens = assigned.filter((a) => a.role.team === 'citizen');
  assert.equal(spies.length, 1);
  assert.equal(citizens.length, 3);
  assert.equal(citizens[0].displayWord, 'فرودگاه');
  assert.equal(spies[0].displayWord, 'شما کلمه رمز را ندارید!');
});

test('buildDowrCircularSeating places teammates directly opposite each other (seat i and seat i + numTeams)', () => {
  const players: Player[] = [
    { id: '1', name: 'علی', isActive: true, avatarId: 0 },
    { id: '2', name: 'سارا', isActive: true, avatarId: 1 },
    { id: '3', name: 'محمد', isActive: true, avatarId: 2 },
    { id: '4', name: 'نگار', isActive: true, avatarId: 3 },
    { id: '5', name: 'رضا', isActive: true, avatarId: 4 },
    { id: '6', name: 'مریم', isActive: true, avatarId: 5 },
  ];

  const { teams, circularSeats } = buildDowrCircularSeating(players);
  assert.equal(teams.length, 3);
  assert.equal(circularSeats.length, 6);

  // Teammates must be 3 seats apart (opposite on a 6-seat circle)
  for (let i = 0; i < 3; i++) {
    assert.equal(circularSeats[i].teamId, circularSeats[i + 3].teamId);
    assert.equal(circularSeats[i].partnerName, circularSeats[i + 3].playerName);
    // Neighbor must be from a different team
    assert.notEqual(circularSeats[i].teamId, circularSeats[(i + 1) % 6].teamId);
  }
});

test('generateCodenamesBoardFromSeed produces identical 25-card boards across two phones with same seed (including Persian digits)', () => {
  const phone1 = generateCodenamesBoardFromSeed('4829', CANONICAL_CODENAMES_WORDS, 'standard');
  const phone2 = generateCodenamesBoardFromSeed('۴۸۲۹', CANONICAL_CODENAMES_WORDS, 'standard');

  assert.equal(phone1.cards.length, 25);
  assert.equal(phone1.startingTeam, phone2.startingTeam);
  assert.deepEqual(phone1.cards, phone2.cards);

  // Check standard role distribution: 9 starting, 8 second, 7 neutral, 1 assassin
  const startCount = phone1.cards.filter((c) => c.role === phone1.startingTeam).length;
  const secondTeam = phone1.startingTeam === 'red' ? 'blue' : 'red';
  const secondCount = phone1.cards.filter((c) => c.role === secondTeam).length;
  const neutralCount = phone1.cards.filter((c) => c.role === 'neutral').length;
  const assassinCount = phone1.cards.filter((c) => c.role === 'assassin').length;

  assert.equal(startCount, 9);
  assert.equal(secondCount, 8);
  assert.equal(neutralCount, 7);
  assert.equal(assassinCount, 1);

  // Check Duet mode distribution: 15 green, 7 neutral, 3 assassin
  const duetBoard = generateCodenamesBoardFromSeed('4829', CANONICAL_CODENAMES_WORDS, 'duet');
  assert.equal(duetBoard.cards.filter((c) => c.role === 'green').length, 15);
  assert.equal(duetBoard.cards.filter((c) => c.role === 'neutral').length, 7);
  assert.equal(duetBoard.cards.filter((c) => c.role === 'assassin').length, 3);
});

test('validateCodenamesClue enforces single-word and prevents using board words', () => {
  const boardWords = ['شیر', 'خورشید', 'تاج', 'سنگ'];
  assert.equal(validateCodenamesClue('پادشاه', boardWords).valid, true);
  assert.equal(validateCodenamesClue('پادشاه جنگل', boardWords).valid, false);
  assert.equal(validateCodenamesClue('شیر', boardWords).valid, false);
  assert.equal(validateCodenamesClue('خورشیدی', boardWords).valid, false);
});

test('generateCodenamesBoardFromSeed supports 5x4 Pictures grid (20 cards: 8 starting, 7 second, 4 neutral, 1 assassin)', () => {
  const mockPictures = Array.from({ length: 30 }, (_, idx) => ({
    id: idx + 1,
    code: `card_${idx + 1}`,
    category_fa: 'فضا، زمان و نجوم',
    title_fa: `تصویر سورئال شماره ${idx + 1}`,
    subject_en: 'moon and clock',
  }));

  const board = generateCodenamesBoardFromSeed('7391', CANONICAL_CODENAMES_WORDS, 'standard', {
    gridSize: '5x4',
    deckType: 'pictures',
    startingTeamOption: 'blue',
    picturesPool: mockPictures,
  });

  assert.equal(board.cards.length, 20);
  assert.equal(board.startingTeam, 'blue');
  assert.equal(board.cards.filter((c) => c.role === 'blue').length, 8);
  assert.equal(board.cards.filter((c) => c.role === 'red').length, 7);
  assert.equal(board.cards.filter((c) => c.role === 'neutral').length, 4);
  assert.equal(board.cards.filter((c) => c.role === 'assassin').length, 1);
  assert.equal(board.cards.every((c) => c.cardType === 'picture' && typeof c.pictureId === 'number'), true);
});


