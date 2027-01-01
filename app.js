/* =========================================================
   PROJECT: ECLIPSE 800 — 禁書攻略戦 (TOEIC 800)
   Main Application Logic (Preserves Full Storage & Backup Schema)
   ========================================================= */

(() => {
  'use strict';

  const STORAGE_KEY = 'toeic_weakness_app_data_v1';
  const GOAL_TOTAL_HOURS = 78;
  const DAILY_GOAL_MINUTES = 180; // 3 hours/day
  const CAT_GOAL_MINUTES = 60;    // 1 hour/day each

  const CATEGORIES = {
    vocab: {
      key: 'vocab',
      label: '詠唱（銀フレ・金フレ）',
      shortLabel: '詠唱',
      subLabel: '銀フレ・金フレ',
      skillName: '詠唱成功',
      icon: '🟦',
      color: '#38bdf8',
    },
    grammar: {
      key: 'grammar',
      label: '術式（でる400・1000）',
      shortLabel: '術式',
      subLabel: 'でる400・1000',
      skillName: '術式発動',
      icon: '🟩',
      color: '#10b981',
    },
    review: {
      key: 'review',
      label: '刻印（復習・音読）',
      shortLabel: '刻印',
      subLabel: '復習・音読',
      skillName: '刻印共鳴',
      icon: '🟪',
      color: '#a855f7',
    },
  };

  const BOOKS = {
    ginfre: {
      key: 'ginfre',
      label: '銀フレ',
      role: '基礎詠唱・単語',
      category: 'vocab',
      badgeClass: 'badge-book-ginfre',
      fillClass: 'fill-book-ginfre',
    },
    kinfre: {
      key: 'kinfre',
      label: '金フレ',
      role: '上級詠唱・単語',
      category: 'vocab',
      badgeClass: 'badge-book-kinfre',
      fillClass: 'fill-book-kinfre',
    },
    deru400: {
      key: 'deru400',
      label: 'でる400',
      role: '基礎術式・文法',
      category: 'grammar',
      badgeClass: 'badge-book-deru400',
      fillClass: 'fill-book-deru400',
    },
    deru1000: {
      key: 'deru1000',
      label: 'でる1000',
      role: '実践術式・文法',
      category: 'grammar',
      badgeClass: 'badge-book-deru1000',
      fillClass: 'fill-book-deru1000',
    },
    other: {
      key: 'other',
      label: '刻印・復習',
      role: '復習・音読',
      category: 'review',
      badgeClass: 'badge-book-other',
      fillClass: 'fill-review',
    },
  };

  const FOUR_BOOK_KEYS = ['ginfre', 'kinfre', 'deru400', 'deru1000'];

  const BOOK_TAG_MAP = {
    '銀フレ': 'ginfre',
    '金フレ': 'kinfre',
    'でる400': 'deru400',
    'でる1000': 'deru1000',
    '刻印': 'other',
  };

  const RANKS = [
    { minHours: 0,  lv: 'RANK', letter: 'E',  title: '見習い観測者',        score: '500〜580点' },
    { minHours: 15, lv: 'RANK', letter: 'C',  title: '蒼穹の解析者',        score: '580〜650点' },
    { minHours: 35, lv: 'RANK', letter: 'B',  title: '禁書を解く者',        score: '650〜720点' },
    { minHours: 55, lv: 'RANK', letter: 'A',  title: '深淵へ挑む者',        score: '720〜785点' },
    { minHours: 78, lv: 'MAX',  letter: 'SS', title: '【覚醒】800の超越者', score: '800点+ 到達圏' },
  ];

  const DEFAULT_WEAKNESSES = [
    {
      id: 'w_01',
      book: 'kinfre',
      category: 'vocab',
      part: 'Part 5',
      question: 'The board of directors will _______ the proposed merger during Friday’s executive session.',
      options: ['deliberate', 'review', 'conclude', 'hesitate'],
      answer: 1,
      explanation: '他動詞として目的語 the proposed merger を直接取れるのは review（検討・精査する）。deliberate は通常 about/on を伴う自動詞用法が頻出。',
      status: 'weak',
      correctStreak: 0,
    },
    {
      id: 'w_02',
      book: 'deru1000',
      category: 'grammar',
      part: 'Part 5',
      question: '_______ the heavy snowfall, all morning flights from Sapporo departed on schedule.',
      options: ['Although', 'Despite', 'Even though', 'Whereas'],
      answer: 1,
      explanation: '後ろに名詞句（the heavy snowfall）が続いているため前置詞 Despite が正解。Although / Even though / Whereas は接続詞で後ろに SV が必要。',
      status: 'weak',
      correctStreak: 0,
    },
    {
      id: 'w_03',
      book: 'deru1000',
      category: 'grammar',
      part: 'Part 5',
      question: 'Ms. Sato requested that every department head _______ the quarterly budget report by noon.',
      options: ['submits', 'submitted', 'submit', 'submitting'],
      answer: 2,
      explanation: '要求・提案を表す動詞 request + that 節の中では仮定法現在（動詞の原形）を使う。主語が三人称単数でも submit。',
      status: 'weak',
      correctStreak: 0,
    },
    {
      id: 'w_04',
      book: 'kinfre',
      category: 'vocab',
      part: 'Part 5',
      question: 'To minimize shipping delays, the warehouse implemented a more _______ inventory tracking system.',
      options: ['efficient', 'sufficient', 'proficient', 'deficient'],
      answer: 0,
      explanation: 'efficient（効率的な）がシステムを修飾する語として最適。sufficient（十分な）、proficient（熟達した）、deficient（不足した）と混同注意。',
      status: 'weak',
      correctStreak: 0,
    },
    {
      id: 'w_05',
      book: 'deru1000',
      category: 'grammar',
      part: 'Part 5',
      question: 'The software update can be installed _______ on company laptops or on approved tablets.',
      options: ['both', 'either', 'neither', 'not only'],
      answer: 1,
      explanation: '後ろに or があるため相関接続詞 either A or B の形を作る either が正解。',
      status: 'reviewing',
      correctStreak: 1,
    },
    {
      id: 'w_06',
      book: 'kinfre',
      category: 'vocab',
      part: 'Part 5',
      question: 'Customers who renew their membership before May 31 are _______ for a 20 percent discount.',
      options: ['capable', 'eligible', 'accessible', 'available'],
      answer: 1,
      explanation: 'be eligible for 〜（〜の資格がある・対象となる）はTOEIC超頻出コロケーション。',
      status: 'weak',
      correctStreak: 0,
    },
    {
      id: 'w_07',
      book: 'other',
      category: 'review',
      part: 'Part 2',
      question: 'Q: "Wouldn’t you prefer to reschedule the client presentation to Thursday?" — 最も自然な間接応答は？',
      options: [
        'Yes, the client lives nearby.',
        'Actually, I’m out of the office all day Thursday.',
        'It was presented last month.',
        'No, I prefer coffee.',
      ],
      answer: 1,
      explanation: 'Part 2 の難問定番「間接応答」。Yes/No を言わずに「木曜は一日不在なんです」と理由で断るパターンを音読で定着させる。',
      status: 'weak',
      correctStreak: 0,
    },
    {
      id: 'w_08',
      book: 'deru1000',
      category: 'grammar',
      part: 'Part 5',
      question: 'Had the supplier _______ the parts earlier, the factory would have met the production deadline.',
      options: ['delivered', 'deliver', 'delivering', 'delivers'],
      answer: 0,
      explanation: '仮定法過去完了の if 省略による倒置（Had + S + 過去分詞）。delivered が正解。',
      status: 'weak',
      correctStreak: 0,
    },
    {
      id: 'w_09',
      book: 'kinfre',
      category: 'vocab',
      part: 'Part 6',
      question: 'The newly renovated conference hall can _______ up to 450 attendees comfortably.',
      options: ['accommodate', 'accumulate', 'accomplish', 'accompany'],
      answer: 0,
      explanation: 'accommodate（収容する、要望に応じる）はTOEIC 800必須語。つづりが似た accumulate（蓄積する）と区別。',
      status: 'reviewing',
      correctStreak: 1,
    },
    {
      id: 'w_10',
      book: 'other',
      category: 'review',
      part: 'Part 7',
      question: 'Part 7 言い換え問題：本文中の "complimentary refreshments will be provided" と同義の選択肢は？',
      options: [
        'Guests must pay for snacks in advance.',
        'Free drinks and light snacks will be offered.',
        'Attendees should compliment the caterer.',
        'The reception has been postponed.',
      ],
      answer: 1,
      explanation: 'complimentary = free of charge（無料の）、refreshments = drinks and light snacks（軽食・飲み物）。言い換え知識を音読で即反応できるようにする。',
      status: 'weak',
      correctStreak: 0,
    },
    // --- 銀フレ（基礎詠唱：オリジナル例文 3問）---
    {
      id: 'w_11',
      book: 'ginfre',
      category: 'vocab',
      part: 'Part 5',
      question: 'All employees must _______ their identification badges when entering the research building.',
      options: ['display', 'decide', 'depend', 'delay'],
      answer: 0,
      explanation: 'display（提示する・見せる）はTOEIC基礎最頻出動詞。IDバッジを「提示する」というビジネス定番フレーズ。',
      status: 'weak',
      correctStreak: 0,
    },
    {
      id: 'w_12',
      book: 'ginfre',
      category: 'vocab',
      part: 'Part 5',
      question: 'The marketing team will hold a brief meeting to _______ the launch date of the new calendar app.',
      options: ['confirm', 'collect', 'connect', 'contain'],
      answer: 0,
      explanation: 'confirm（確認する・確定する）は日程や予約の文脈で超頻出の基礎単語。launch date（発売日）を確定する。',
      status: 'weak',
      correctStreak: 0,
    },
    {
      id: 'w_13',
      book: 'ginfre',
      category: 'vocab',
      part: 'Part 5',
      question: 'Due to unexpected road repairs, the shuttle bus arrived twenty minutes _______ than planned.',
      options: ['later', 'lately', 'latest', 'late'],
      answer: 0,
      explanation: '後ろに than があるため比較級 later が正解。lately（最近）との混同に注意する基礎重要ポイント。',
      status: 'weak',
      correctStreak: 0,
    },
    // --- でる400（基礎術式：オリジナル例文 3問）---
    {
      id: 'w_14',
      book: 'deru400',
      category: 'grammar',
      part: 'Part 5',
      question: 'Ms. Takahashi checked the final invoice _______ before sending it to the accounting office.',
      options: ['care', 'careful', 'carefully', 'carefulness'],
      answer: 2,
      explanation: '品詞の基本：動詞 checked を修飾できるのは副詞 carefully（注意深く）。「S + V + O + 副詞」の語順を即判断する。',
      status: 'weak',
      correctStreak: 0,
    },
    {
      id: 'w_15',
      book: 'deru400',
      category: 'grammar',
      part: 'Part 5',
      question: 'The graphic designer finished the brochure layout by _______ ahead of Friday’s deadline.',
      options: ['she', 'her', 'hers', 'herself'],
      answer: 3,
      explanation: '代名詞の基本：by + 再帰代名詞（by herself＝ひとりで・独力で）は基礎文法の超頻出慣用表現。',
      status: 'weak',
      correctStreak: 0,
    },
    {
      id: 'w_16',
      book: 'deru400',
      category: 'grammar',
      part: 'Part 5',
      question: 'Our local branch office _______ three new customer support representatives next Monday.',
      options: ['hired', 'will hire', 'has hired', 'hiring'],
      answer: 1,
      explanation: '時制の基本：文末に未来を表す語句 next Monday があるため、未来形 will hire を選ぶ。',
      status: 'weak',
      correctStreak: 0,
    },
  ];

  // ==================== State ====================
  let state = loadState();
  let ui = {
    activeTab: 'home',
    manualCategory: 'vocab',
    weaknessFilter: 'active',
    quizIndex: 0,
    quizAnswered: false,
    quizCombo: 0,
    mix5: {
      active: false,
      queueIds: [],
      index: 0,
      correct: 0,
      finished: false,
    },
    heatmapMode: 'study', // 'study' | 'answers'
    selectedBarDate: null,
    selectedHeatmapDate: null,
  };
  let timerIntervalId = null;
  let dmgFloatTimeoutId = null;

  // ==================== Date Helpers (Local Time) ====================
  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function formatDateKey(dateObj) {
    return `${dateObj.getFullYear()}-${pad2(dateObj.getMonth() + 1)}-${pad2(dateObj.getDate())}`;
  }

  function todayKey() {
    return formatDateKey(new Date());
  }

  function offsetDateKey(daysOffset) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + daysOffset);
    return formatDateKey(d);
  }

  function parseDateKey(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0);
  }

  function formatJapaneseDate(key) {
    const d = parseDateKey(key);
    const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日(${weekdays[d.getDay()]})`;
  }

  function formatShortDate(key) {
    const d = parseDateKey(key);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  }

  function formatMinutesJP(totalMin) {
    const m = Math.round(totalMin);
    const h = Math.floor(m / 60);
    const rem = m % 60;
    if (h === 0) return `${rem}分`;
    if (rem === 0) return `${h}時間`;
    return `${h}時間${pad2(rem)}分`;
  }

  function formatTimerClock(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
  }

  function formatPillClock(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return h > 0 ? `${h}:${pad2(m)}:${pad2(s)}` : `${pad2(m)}:${pad2(s)}`;
  }

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ==================== Persistence ====================
  function inferBookKey(rawItem) {
    if (rawItem && BOOKS[rawItem.book]) return rawItem.book;
    const defMatch = DEFAULT_WEAKNESSES.find((d) => d.id === rawItem?.id);
    if (defMatch) return defMatch.book;
    if (rawItem?.category === 'vocab') return 'kinfre';
    if (rawItem?.category === 'grammar') return 'deru1000';
    return 'other';
  }

  function createFreshState() {
    return {
      version: 1,
      migrated4Books: true,
      studyLogs: {},
      answerLogs: {},
      weaknesses: DEFAULT_WEAKNESSES.map((w) => ({ ...w, options: [...w.options] })),
      activeTimer: {
        running: false,
        category: 'vocab',
        accumulatedMs: 0,
        startedAt: null,
        memo: '',
      },
    };
  }

  function normalizeState(raw) {
    const base = createFreshState();
    if (!raw || typeof raw !== 'object') return base;

    const studyLogs = {};
    if (raw.studyLogs && typeof raw.studyLogs === 'object' && !Array.isArray(raw.studyLogs)) {
      for (const [dateKey, entries] of Object.entries(raw.studyLogs)) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !Array.isArray(entries)) continue;
        const cleanEntries = entries
          .filter((e) => e && typeof e === 'object' && Number(e.minutes) > 0)
          .map((e) => ({
            id: typeof e.id === 'string' && e.id ? e.id : uid('sl'),
            category: CATEGORIES[e.category] ? e.category : 'vocab',
            minutes: Math.max(1, Math.round(Number(e.minutes))),
            memo: typeof e.memo === 'string' ? e.memo.slice(0, 80) : '',
            createdAt: Number(e.createdAt) || Date.now(),
          }));
        if (cleanEntries.length > 0) {
          studyLogs[dateKey] = cleanEntries;
        }
      }
    }

    const answerLogs = {};
    if (raw.answerLogs && typeof raw.answerLogs === 'object') {
      for (const [dateKey, count] of Object.entries(raw.answerLogs)) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey) && Number(count) > 0) {
          answerLogs[dateKey] = Math.round(Number(count));
        }
      }
    }

    let weaknesses = base.weaknesses;
    if (Array.isArray(raw.weaknesses) && raw.weaknesses.length > 0) {
      weaknesses = raw.weaknesses
        .filter((w) => w && typeof w.question === 'string' && Array.isArray(w.options) && w.options.length === 4)
        .map((w) => {
          const bookKey = inferBookKey(w);
          const inferredCat = BOOKS[bookKey] ? BOOKS[bookKey].category : (CATEGORIES[w.category] ? w.category : 'vocab');
          return {
            id: typeof w.id === 'string' ? w.id : uid('w'),
            book: bookKey,
            category: CATEGORIES[w.category] ? w.category : inferredCat,
            part: typeof w.part === 'string' ? w.part : 'Part 5',
            question: w.question,
            options: w.options.map((o) => String(o)),
            answer: Math.min(3, Math.max(0, Number(w.answer) || 0)),
            explanation: typeof w.explanation === 'string' ? w.explanation : '',
            status: ['weak', 'reviewing', 'mastered'].includes(w.status) ? w.status : 'weak',
            correctStreak: Math.max(0, Math.min(99, Number(w.correctStreak) || (w.status === 'mastered' ? 3 : 0))),
          };
        });

      // One-time gentle migration for existing v1 users: add the 6 new 銀フレ / でる400 starter items
      if (!raw.migrated4Books) {
        const existingIds = new Set(weaknesses.map((w) => w.id));
        const newStarters = DEFAULT_WEAKNESSES.filter(
          (d) => (d.book === 'ginfre' || d.book === 'deru400') && !existingIds.has(d.id)
        ).map((d) => ({ ...d, options: [...d.options] }));
        if (newStarters.length > 0) {
          weaknesses = [...weaknesses, ...newStarters];
        }
      }
    }

    const t = raw.activeTimer && typeof raw.activeTimer === 'object' ? raw.activeTimer : {};
    const activeTimer = {
      running: Boolean(t.running && t.startedAt),
      category: CATEGORIES[t.category] ? t.category : 'vocab',
      accumulatedMs: Math.max(0, Number(t.accumulatedMs) || 0),
      startedAt: t.running && Number(t.startedAt) ? Number(t.startedAt) : null,
      memo: typeof t.memo === 'string' ? t.memo.slice(0, 80) : '',
    };

    return {
      version: 1,
      migrated4Books: true,
      studyLogs,
      answerLogs,
      weaknesses,
      activeTimer,
    };
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return createFreshState();
      return normalizeState(JSON.parse(saved));
    } catch (err) {
      console.warn('Failed to parse saved state:', err);
      return createFreshState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Failed to save state:', err);
      showToast('保存に失敗しました（ストレージ容量を確認してください）', 'danger');
    }
  }

  // ==================== Aggregations ====================
  function getDayBreakdown(dateKey) {
    const entries = state.studyLogs[dateKey] || [];
    const totals = { vocab: 0, grammar: 0, review: 0, total: 0 };
    for (const e of entries) {
      if (totals[e.category] !== undefined) {
        totals[e.category] += e.minutes;
      }
      totals.total += e.minutes;
    }
    return totals;
  }

  function getAllTimeBreakdown() {
    const totals = { vocab: 0, grammar: 0, review: 0, total: 0 };
    for (const entries of Object.values(state.studyLogs)) {
      for (const e of entries) {
        if (totals[e.category] !== undefined) {
          totals[e.category] += e.minutes;
        }
        totals.total += e.minutes;
      }
    }
    return totals;
  }

  function getRankInfo(totalHours) {
    let currentIndex = 0;
    for (let i = 0; i < RANKS.length; i++) {
      if (totalHours >= RANKS[i].minHours) {
        currentIndex = i;
      }
    }
    const current = RANKS[currentIndex];
    const next = RANKS[currentIndex + 1] || null;
    return { current, next };
  }

  function getStreakDays() {
    let streak = 0;
    let offset = 0;
    const today = todayKey();
    const hasActivity = (k) => getDayBreakdown(k).total > 0 || (state.answerLogs[k] || 0) > 0;

    if (!hasActivity(today)) {
      offset = -1;
    }
    while (streak < 365) {
      const k = offsetDateKey(offset);
      if (hasActivity(k)) {
        streak++;
        offset--;
      } else {
        break;
      }
    }
    return streak;
  }

  function getAllStudyEntriesSorted() {
    const flat = [];
    for (const [dateKey, entries] of Object.entries(state.studyLogs)) {
      for (const e of entries) {
        flat.push({ ...e, date: dateKey });
      }
    }
    flat.sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
    return flat;
  }

  // ==================== Study Log Mutations ====================
  function addStudyLog(dateKey, category, minutes, memo = '') {
    const cleanMin = Math.max(1, Math.min(720, Math.round(Number(minutes))));
    const cleanCat = CATEGORIES[category] ? category : 'vocab';
    const cleanDate = /^\d{4}-\d{2}-\d{2}$/.test(dateKey) ? dateKey : todayKey();
    const cleanMemo = String(memo || '').trim().slice(0, 80);

    if (!state.studyLogs[cleanDate]) {
      state.studyLogs[cleanDate] = [];
    }
    state.studyLogs[cleanDate].push({
      id: uid('sl'),
      category: cleanCat,
      minutes: cleanMin,
      memo: cleanMemo,
      createdAt: Date.now(),
    });
    saveState();
    renderAll();
    triggerBossDamageFx(cleanMin);

    const catObj = CATEGORIES[cleanCat];
    const dateLabel = cleanDate === todayKey() ? '今日' : formatShortDate(cleanDate);
    showToast(`⚔️ ボスに ${cleanMin}分のダメージを与えた！（${catObj.icon}${catObj.shortLabel}・${dateLabel}）`, 'damage');
  }

  function updateStudyLog(logId, newDate, newCat, newMin, newMemo) {
    let foundEntry = null;
    let oldDate = null;

    for (const [dateKey, entries] of Object.entries(state.studyLogs)) {
      const idx = entries.findIndex((e) => e.id === logId);
      if (idx !== -1) {
        foundEntry = entries[idx];
        oldDate = dateKey;
        entries.splice(idx, 1);
        if (entries.length === 0) delete state.studyLogs[dateKey];
        break;
      }
    }
    if (!foundEntry) return;

    const targetDate = /^\d{4}-\d{2}-\d{2}$/.test(newDate) ? newDate : oldDate;
    if (!state.studyLogs[targetDate]) state.studyLogs[targetDate] = [];

    state.studyLogs[targetDate].push({
      ...foundEntry,
      category: CATEGORIES[newCat] ? newCat : foundEntry.category,
      minutes: Math.max(1, Math.min(720, Math.round(Number(newMin) || foundEntry.minutes))),
      memo: String(newMemo || '').trim().slice(0, 80),
    });

    saveState();
    renderAll();
    showToast('攻略ログを更新しました', 'success');
  }

  function deleteStudyLog(logId) {
    for (const [dateKey, entries] of Object.entries(state.studyLogs)) {
      const idx = entries.findIndex((e) => e.id === logId);
      if (idx !== -1) {
        entries.splice(idx, 1);
        if (entries.length === 0) delete state.studyLogs[dateKey];
        saveState();
        renderAll();
        showToast('攻略ログを削除しました', 'danger');
        return;
      }
    }
  }

  function triggerBossDamageFx(damageMin) {
    const card = document.getElementById('homeBossCard');
    const floatEl = document.getElementById('bossDamageFloat');
    if (card) {
      card.classList.remove('damage-hit');
      void card.offsetWidth;
      card.classList.add('damage-hit');
    }
    if (floatEl && damageMin) {
      floatEl.textContent = `-${damageMin} MIN DMG`;
      floatEl.classList.remove('hidden');
      floatEl.style.animation = 'none';
      void floatEl.offsetWidth;
      floatEl.style.animation = '';
      clearTimeout(dmgFloatTimeoutId);
      dmgFloatTimeoutId = setTimeout(() => {
        floatEl.classList.add('hidden');
      }, 1850);
    }
  }

  // ==================== Built-in Timer ====================
  function getTimerElapsedMs() {
    const t = state.activeTimer;
    return t.accumulatedMs + (t.running && t.startedAt ? Math.max(0, Date.now() - t.startedAt) : 0);
  }

  function startOrPauseTimer() {
    const t = state.activeTimer;
    if (t.running) {
      t.accumulatedMs = getTimerElapsedMs();
      t.running = false;
      t.startedAt = null;
      saveState();
      renderTimerUI();
      showToast('魔導タイマーを一時停止しました');
    } else {
      t.running = true;
      t.startedAt = Date.now();
      saveState();
      ensureTimerLoop();
      renderTimerUI();
    }
  }

  function finishAndSaveTimer() {
    const elapsedMs = getTimerElapsedMs();
    if (elapsedMs < 1000) {
      showToast('計測時間が0秒のため記録できません', 'danger');
      return;
    }
    const minutes = Math.max(1, Math.round(elapsedMs / 60000));
    const cat = state.activeTimer.category;
    const memo = document.getElementById('timerMemoInput').value.trim();

    state.activeTimer.running = false;
    state.activeTimer.accumulatedMs = 0;
    state.activeTimer.startedAt = null;
    state.activeTimer.memo = '';
    document.getElementById('timerMemoInput').value = '';

    addStudyLog(todayKey(), cat, minutes, memo || '魔導タイマー計測');
    renderTimerUI();
  }

  function resetTimer() {
    const elapsedMs = getTimerElapsedMs();
    if (elapsedMs > 5000 && !confirm('計測中のタイマーをリセットしますか？')) return;
    state.activeTimer.running = false;
    state.activeTimer.accumulatedMs = 0;
    state.activeTimer.startedAt = null;
    saveState();
    renderTimerUI();
  }

  function ensureTimerLoop() {
    if (timerIntervalId) return;
    timerIntervalId = setInterval(() => {
      if (state.activeTimer.running) {
        updateTimerDigitsOnly();
      } else {
        clearInterval(timerIntervalId);
        timerIntervalId = null;
      }
    }, 250);
  }

  function updateTimerDigitsOnly() {
    const elapsed = getTimerElapsedMs();
    const displayEl = document.getElementById('timerDisplay');
    const pillEl = document.getElementById('headerTimerPill');
    const pillTextEl = document.getElementById('headerTimerText');
    const btnFinish = document.getElementById('btnTimerFinish');
    const btnReset = document.getElementById('btnTimerReset');

    if (displayEl) displayEl.textContent = formatTimerClock(elapsed);
    if (btnFinish) btnFinish.disabled = elapsed < 1000;
    if (btnReset) btnReset.disabled = elapsed < 1000 && !state.activeTimer.running;
    if (pillEl && pillTextEl) {
      if (state.activeTimer.running || elapsed > 0) {
        pillEl.classList.remove('hidden');
        pillTextEl.textContent = formatPillClock(elapsed);
      } else {
        pillEl.classList.add('hidden');
      }
    }
  }

  function renderTimerUI() {
    const t = state.activeTimer;
    const elapsed = getTimerElapsedMs();
    const cat = CATEGORIES[t.category] || CATEGORIES.vocab;

    document.querySelectorAll('#timerCatSelector .cat-chip').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cat === t.category);
    });

    const statusPill = document.getElementById('timerStatusPill');
    const btnStartPause = document.getElementById('btnTimerStartPause');
    const btnFinish = document.getElementById('btnTimerFinish');
    const btnReset = document.getElementById('btnTimerReset');
    const hintEl = document.getElementById('timerHint');
    const memoInput = document.getElementById('timerMemoInput');

    if (document.activeElement !== memoInput && memoInput.value !== t.memo) {
      memoInput.value = t.memo;
    }

    statusPill.classList.remove('running', 'paused');
    if (t.running) {
      statusPill.textContent = 'ACTIVE';
      statusPill.classList.add('running');
      btnStartPause.textContent = '⏸ 一時停止';
      btnStartPause.classList.remove('btn-primary');
      btnStartPause.classList.add('btn-secondary');
      hintEl.textContent = `${cat.icon} ${cat.label} を展開中…`;
    } else if (elapsed > 0) {
      statusPill.textContent = 'PAUSED';
      statusPill.classList.add('paused');
      btnStartPause.textContent = '▶ 再開';
      btnStartPause.classList.add('btn-primary');
      btnStartPause.classList.remove('btn-secondary');
      hintEl.textContent = `一時停止中（記録すると約 ${Math.max(1, Math.round(elapsed / 60000))}分のダメージ）`;
    } else {
      statusPill.textContent = 'STANDBY';
      btnStartPause.textContent = '▶ 開始';
      btnStartPause.classList.add('btn-primary');
      btnStartPause.classList.remove('btn-secondary');
      hintEl.textContent = '術種を選んで「開始」をタップ';
    }

    btnFinish.disabled = elapsed < 1000;
    btnReset.disabled = elapsed < 1000 && !t.running;

    updateTimerDigitsOnly();
    if (t.running) ensureTimerLoop();
  }

  // ==================== Render: Boss HP & Home ====================
  function renderBossAndHome() {
    const allTime = getAllTimeBreakdown();
    const totalHours = allTime.total / 60;
    const remainingHours = Math.max(0, GOAL_TOTAL_HOURS - totalHours);
    const achievementPct = Math.min(100, (totalHours / GOAL_TOTAL_HOURS) * 100);
    const hpPct = Math.max(0, 100 - achievementPct);
    const defeated = totalHours >= GOAL_TOTAL_HOURS;

    const { current: rank, next: nextRank } = getRankInfo(totalHours);

    const bossCard = document.getElementById('homeBossCard');
    bossCard.classList.toggle('boss-defeated', defeated);

    const hpNumberText = defeated
      ? `討伐完了！累計 ${totalHours.toFixed(1)}時間 / 達成率 100%`
      : `残り ${remainingHours.toFixed(1)}時間 / 達成率 ${achievementPct.toFixed(1)}%`;

    document.getElementById('homeBossNumbers').textContent = hpNumberText;
    document.getElementById('statsBossDetail').textContent = hpNumberText;

    const homeFill = document.getElementById('homeBossFill');
    const statsFill = document.getElementById('statsBossFill');
    homeFill.style.width = `${hpPct.toFixed(2)}%`;
    statsFill.style.width = `${hpPct.toFixed(2)}%`;
    homeFill.classList.toggle('hp-low', hpPct <= 30 && !defeated);
    statsFill.classList.toggle('hp-low', hpPct <= 30 && !defeated);

    document.getElementById('homeBossTrack').setAttribute('aria-valuenow', Math.round(hpPct));

    // Rank UI
    document.getElementById('homeRankLetter').textContent = rank.letter;
    document.getElementById('homeRankLv').textContent = rank.lv;
    document.getElementById('statsRankLetter').textContent = rank.letter;
    document.getElementById('statsRankLv').textContent = rank.lv;

    document.getElementById('homeRankTitle').textContent = rank.title;
    document.getElementById('homeRankScore').textContent = `推定到達目安: ${rank.score}`;
    document.getElementById('homeTotalHours').textContent = `累計 ${totalHours.toFixed(1)}h`;

    const milestoneEl = document.getElementById('homeNextMilestone');
    if (nextRank) {
      const diff = Math.max(0.1, nextRank.minHours - totalHours);
      milestoneEl.textContent = `次の称号「${nextRank.title}」まであと ${diff.toFixed(1)}時間`;
    } else {
      milestoneEl.textContent = '✦ 深淵の門番【THE 800】を完全討伐！覚醒の境地に到達しました';
    }

    // Stats category totals
    document.getElementById('statsTotalVocab').textContent = `${(allTime.vocab / 60).toFixed(1)}h`;
    document.getElementById('statsTotalGrammar').textContent = `${(allTime.grammar / 60).toFixed(1)}h`;
    document.getElementById('statsTotalReview').textContent = `${(allTime.review / 60).toFixed(1)}h`;

    // Today's 3-Hour Pace Progress Bar
    const today = todayKey();
    const todayData = getDayBreakdown(today);
    const pctToday = Math.round((todayData.total / DAILY_GOAL_MINUTES) * 100);
    const scaleMax = Math.max(DAILY_GOAL_MINUTES, todayData.total);

    document.getElementById('homeTodayDateLabel').textContent = formatJapaneseDate(today);
    const todayBadge = document.getElementById('homeTodayTotalBadge');
    todayBadge.textContent = todayData.total >= DAILY_GOAL_MINUTES
      ? `${formatMinutesJP(todayData.total)} / 3時間 🔥`
      : `${formatMinutesJP(todayData.total)} / 3時間 (${pctToday}%)`;
    todayBadge.classList.toggle('goal-done', todayData.total >= DAILY_GOAL_MINUTES);

    document.getElementById('studyTodaySummary').textContent =
      `${formatMinutesJP(todayData.total)} / 3時間 (${pctToday}%)`;

    const setStackedBar = (vId, gId, rId, markerId) => {
      const vEl = document.getElementById(vId);
      const gEl = document.getElementById(gId);
      const rEl = document.getElementById(rId);
      const mEl = document.getElementById(markerId);

      vEl.style.width = `${(todayData.vocab / scaleMax) * 100}%`;
      gEl.style.width = `${(todayData.grammar / scaleMax) * 100}%`;
      rEl.style.width = `${(todayData.review / scaleMax) * 100}%`;

      [vEl, gEl, rEl].forEach((el) => {
        el.style.borderTopRightRadius = '0';
        el.style.borderBottomRightRadius = '0';
        el.style.borderTopLeftRadius = '0';
        el.style.borderBottomLeftRadius = '0';
      });
      const activeSegs = [
        { el: vEl, val: todayData.vocab },
        { el: gEl, val: todayData.grammar },
        { el: rEl, val: todayData.review },
      ].filter((s) => s.val > 0);
      if (activeSegs.length > 0) {
        activeSegs[0].el.style.borderTopLeftRadius = '999px';
        activeSegs[0].el.style.borderBottomLeftRadius = '999px';
        activeSegs[activeSegs.length - 1].el.style.borderTopRightRadius = '999px';
        activeSegs[activeSegs.length - 1].el.style.borderBottomRightRadius = '999px';
      }

      mEl.style.left = `${(DAILY_GOAL_MINUTES / scaleMax) * 100}%`;
    };

    setStackedBar('homeSegVocab', 'homeSegGrammar', 'homeSegReview', 'homeGoalMarker');
    setStackedBar('studySegVocab', 'studySegGrammar', 'studySegReview', 'studyGoalMarker');

    const updateMini = (catKey, valId, fillId) => {
      const m = todayData[catKey];
      const doneMark = m >= CAT_GOAL_MINUTES ? ' ✓' : '';
      document.getElementById(valId).textContent = `${m} / ${CAT_GOAL_MINUTES}分${doneMark}`;
      document.getElementById(fillId).style.width = `${Math.min(100, (m / CAT_GOAL_MINUTES) * 100)}%`;
    };
    updateMini('vocab', 'homeMiniVocab', 'homeMiniFillVocab');
    updateMini('grammar', 'homeMiniGrammar', 'homeMiniFillGrammar');
    updateMini('review', 'homeMiniReview', 'homeMiniFillReview');

    // KPIs & Streak
    document.getElementById('homeTodayAnswers').textContent = `${state.answerLogs[today] || 0}問`;
    const masteredCount = state.weaknesses.filter((w) => w.status === 'mastered').length;
    const remainingCount = state.weaknesses.length - masteredCount;
    document.getElementById('homeRemainingWeaknesses').textContent = `${remainingCount}件`;
    document.getElementById('homeMasteredWeaknesses').textContent = `${masteredCount}件`;

    const streak = getStreakDays();
    document.getElementById('headerStreakBadge').textContent = `🔥 ${streak}日`;
  }

  // ==================== Render: Study Log History ====================
  function renderStudyHistory() {
    const filter = document.getElementById('logFilterSelect').value;
    const listEl = document.getElementById('studyLogList');
    let entries = getAllStudyEntriesSorted();

    if (filter === 'today') {
      const t = todayKey();
      entries = entries.filter((e) => e.date === t);
    } else if (filter === 'recent') {
      entries = entries.slice(0, 30);
    }

    if (entries.length === 0) {
      listEl.innerHTML = `<div class="empty-state">まだ攻略ログがありません。<br>魔導タイマーまたは「+15分 / +30分 / +60分」で【THE 800】へ最初の攻撃を記録しましょう。</div>`;
      return;
    }

    const grouped = new Map();
    for (const entry of entries) {
      if (!grouped.has(entry.date)) grouped.set(entry.date, []);
      grouped.get(entry.date).push(entry);
    }

    let html = '';
    for (const [dateKey, items] of grouped.entries()) {
      const dayTotal = getDayBreakdown(dateKey).total;
      const isToday = dateKey === todayKey();
      html += `
        <div class="log-date-heading">
          <span>${isToday ? '今日・' : ''}${formatJapaneseDate(dateKey)}</span>
          <span>合計 ${formatMinutesJP(dayTotal)}</span>
        </div>
      `;
      for (const item of items) {
        const cat = CATEGORIES[item.category] || CATEGORIES.vocab;
        html += `
          <div class="log-item">
            <div class="log-item-left">
              <div class="log-cat-bar bar-${cat.key}"></div>
              <div class="log-meta">
                <div class="log-title-line">
                  <span class="log-cat-tag tag-${cat.key}">${cat.icon} ${cat.label}</span>
                  <span class="log-minutes">${item.minutes}分</span>
                </div>
                ${item.memo ? `<div class="log-memo">${escapeHtml(item.memo)}</div>` : ''}
              </div>
            </div>
            <div class="log-actions">
              <button type="button" class="icon-btn" data-edit-log="${item.id}" title="編集・日付変更" aria-label="編集">✎</button>
              <button type="button" class="icon-btn del" data-del-log="${item.id}" title="削除" aria-label="削除">🗑</button>
            </div>
          </div>
        `;
      }
    }
    listEl.innerHTML = html;
  }

  // ==================== Render: 14-Day Stacked Bar Chart ====================
  function render14DayBarChart() {
    const container = document.getElementById('barChartContainer');
    const detailEl = document.getElementById('barChartDetail');
    const avgEl = document.getElementById('chart14Avg');

    const days = [];
    let sumMin = 0;
    let maxMin = DAILY_GOAL_MINUTES;

    for (let offset = -13; offset <= 0; offset++) {
      const k = offsetDateKey(offset);
      const b = getDayBreakdown(k);
      sumMin += b.total;
      if (b.total > maxMin) maxMin = b.total;
      days.push({ dateKey: k, ...b, isToday: offset === 0 });
    }

    const avgHours = sumMin / 60 / 14;
    avgEl.textContent = `平均 ${avgHours.toFixed(1)}h/日`;

    const maxHours = Math.max(3.5, Math.ceil(((maxMin / 60) + 0.3) * 2) / 2);
    const W = 560;
    const H = 215;
    const padL = 34;
    const padR = 14;
    const padT = 18;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const colW = plotW / days.length;
    const barW = Math.min(22, colW * 0.62);

    const yForHours = (h) => padT + plotH - (h / maxHours) * plotH;

    const maxTick = Math.floor(maxHours);
    let gridSvg = '';
    for (let h = 0; h <= maxTick; h++) {
      const y = yForHours(h);
      gridSvg += `
        <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}"
              stroke="rgba(148,163,184,0.16)" stroke-width="1" />
        <text x="${padL - 7}" y="${y + 4}" text-anchor="end"
              fill="#94a3b8" font-size="10.5" font-weight="600">${h}h</text>
      `;
    }

    let barsSvg = '';
    days.forEach((d, idx) => {
      const cx = padL + idx * colW + colW / 2;
      const x = cx - barW / 2;

      const vH = (d.vocab / 60 / maxHours) * plotH;
      const gH = (d.grammar / 60 / maxHours) * plotH;
      const rH = (d.review / 60 / maxHours) * plotH;

      const yVocab = padT + plotH - vH;
      const yGrammar = yVocab - gH;
      const yReview = yGrammar - rH;

      const selected = ui.selectedBarDate === d.dateKey ? 'selected' : '';
      const labelColor = d.isToday ? '#38bdf8' : '#94a3b8';
      const labelWeight = d.isToday ? '800' : '500';
      const shortDate = formatShortDate(d.dateKey);

      barsSvg += `
        <g class="chart-bar-group ${selected}" data-bar-date="${d.dateKey}">
          <rect class="chart-hit-bg" x="${padL + idx * colW + 2}" y="${padT}" width="${colW - 4}" height="${plotH}" rx="6" fill="transparent" />
          ${vH > 0 ? `<rect x="${x}" y="${yVocab}" width="${barW}" height="${vH}" rx="2" fill="#38bdf8" />` : ''}
          ${gH > 0 ? `<rect x="${x}" y="${yGrammar}" width="${barW}" height="${gH}" rx="2" fill="#10b981" />` : ''}
          ${rH > 0 ? `<rect x="${x}" y="${yReview}" width="${barW}" height="${rH}" rx="2" fill="#a855f7" />` : ''}
          <text x="${cx}" y="${H - 12}" text-anchor="middle" fill="${labelColor}" font-size="9.5" font-weight="${labelWeight}">${shortDate}</text>
        </g>
      `;
    });

    const goalY = yForHours(3);
    const goalLineSvg = `
      <line x1="${padL}" y1="${goalY}" x2="${W - padR}" y2="${goalY}"
            stroke="#f59e0b" stroke-width="2" stroke-dasharray="6 4" />
      <rect x="${W - padR - 54}" y="${goalY - 19}" width="54" height="16" rx="5" fill="rgba(245,158,11,0.2)" stroke="rgba(245,158,11,0.6)" />
      <text x="${W - padR - 27}" y="${goalY - 8}" text-anchor="middle" fill="#fcd34d" font-size="9.5" font-weight="800">目標 3h</text>
    `;

    container.innerHTML = `
      <svg class="bar-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="直近14日間の3色積み上げ勉強時間グラフ">
        ${gridSvg}
        ${barsSvg}
        ${goalLineSvg}
      </svg>
    `;

    const activeDate = ui.selectedBarDate || todayKey();
    const info = getDayBreakdown(activeDate);
    if (info.total > 0) {
      detailEl.textContent = `${formatJapaneseDate(activeDate)}：合計 ${formatMinutesJP(info.total)}（🟦詠唱 ${info.vocab}分 / 🟩術式 ${info.grammar}分 / 🟪刻印 ${info.review}分）`;
    } else {
      detailEl.textContent = `${formatJapaneseDate(activeDate)}：記録なし（棒をタップして日別内訳を表示）`;
    }
  }

  // ==================== Render: Heatmap (Study Time / Answer Count Toggle) ====================
  function renderHeatmap() {
    const gridEl = document.getElementById('heatmapGrid');
    const legendEl = document.getElementById('heatmapLegend');
    const detailEl = document.getElementById('heatmapDetail');

    const mode = ui.heatmapMode;
    gridEl.className = `heatmap-grid mode-${mode}`;
    legendEl.className = `heatmap-legend legend-${mode}`;

    document.querySelectorAll('#heatmapModeToggle .seg-btn').forEach((btn) => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const todayStr = formatDateKey(today);
    const endOfWeek = new Date(today);
    endOfWeek.setDate(today.getDate() + (6 - today.getDay()));

    const totalCells = 12 * 7;
    const startDate = new Date(endOfWeek);
    startDate.setDate(endOfWeek.getDate() - (totalCells - 1));

    let html = '';
    for (let i = 0; i < totalCells; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const k = formatDateKey(d);

      if (k > todayStr) {
        html += `<div class="hm-cell" style="opacity:0;pointer-events:none;"></div>`;
        continue;
      }

      const studyMin = getDayBreakdown(k).total;
      const ansCount = state.answerLogs[k] || 0;
      let lv = 0;

      if (mode === 'study') {
        if (studyMin >= 180) lv = 4;
        else if (studyMin >= 120) lv = 3;
        else if (studyMin >= 60) lv = 2;
        else if (studyMin > 0) lv = 1;
      } else {
        if (ansCount >= 15) lv = 4;
        else if (ansCount >= 8) lv = 3;
        else if (ansCount >= 4) lv = 2;
        else if (ansCount > 0) lv = 1;
      }

      const selected = ui.selectedHeatmapDate === k ? 'selected' : '';
      const tooltip = `${formatJapaneseDate(k)} | 勉強 ${formatMinutesJP(studyMin)} / 回答 ${ansCount}問`;
      html += `<div class="hm-cell hm-lv-${lv} ${selected}" data-hm-date="${k}" title="${escapeHtml(tooltip)}"></div>`;
    }
    gridEl.innerHTML = html;

    const targetDate = ui.selectedHeatmapDate || todayStr;
    const targetStudy = getDayBreakdown(targetDate).total;
    const targetAns = state.answerLogs[targetDate] || 0;
    detailEl.textContent = `${formatShortDate(targetDate)}: ⏱️ ${formatMinutesJP(targetStudy)} / 📝 ${targetAns}問`;
  }

  // ==================== Render: 4-Book Defeat Rate Gauges ====================
  function renderBookProgressStats() {
    const gridEl = document.getElementById('bookProgressGrid');
    const summaryEl = document.getElementById('statsBooksSummary');
    if (!gridEl) return;

    let totalAll4 = 0;
    let defeatedAll4 = 0;

    const html = FOUR_BOOK_KEYS.map((bookKey) => {
      const book = BOOKS[bookKey];
      const items = state.weaknesses.filter((w) => w.book === bookKey);
      const total = items.length;
      const defeated = items.filter((w) => w.status === 'mastered').length;
      const pct = total > 0 ? Math.round((defeated / total) * 100) : 0;

      totalAll4 += total;
      defeatedAll4 += defeated;

      return `
        <button type="button" class="book-gauge-item" data-jump-book="${bookKey}">
          <div class="book-gauge-top">
            <div class="book-gauge-left">
              <span class="mini-badge ${book.badgeClass}">${book.label}</span>
              <span class="book-gauge-role">${book.role}</span>
            </div>
            <span class="book-gauge-right">${defeated} / ${total} (${pct}%)</span>
          </div>
          <div class="book-gauge-track">
            <div class="book-gauge-fill ${book.fillClass}" style="width: ${pct}%"></div>
          </div>
        </button>
      `;
    }).join('');

    gridEl.innerHTML = html;
    if (summaryEl) {
      summaryEl.textContent = `${defeatedAll4} / ${totalAll4} 撃破`;
    }
  }

  // ==================== Render: Weakness Drill & List ====================
  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function startQuickMix5() {
    // Draw up to 5 questions mixed across all 4 reference books (prioritizing unsealed)
    const picked = [];
    const pickedIds = new Set();

    // Pass 1: pick 1 from each of the 4 books (preferring unsealed)
    for (const bk of shuffleArray(FOUR_BOOK_KEYS)) {
      const poolUnsealed = shuffleArray(state.weaknesses.filter((w) => w.book === bk && w.status !== 'mastered'));
      const poolAny = shuffleArray(state.weaknesses.filter((w) => w.book === bk));
      const candidate = poolUnsealed[0] || poolAny[0];
      if (candidate && !pickedIds.has(candidate.id)) {
        picked.push(candidate);
        pickedIds.add(candidate.id);
      }
    }

    // Pass 2: fill remaining slots up to 5 from the 4 books (unsealed first, then any)
    const restUnsealed = shuffleArray(
      state.weaknesses.filter((w) => FOUR_BOOK_KEYS.includes(w.book) && w.status !== 'mastered' && !pickedIds.has(w.id))
    );
    const restAny = shuffleArray(
      state.weaknesses.filter((w) => FOUR_BOOK_KEYS.includes(w.book) && !pickedIds.has(w.id))
    );
    for (const item of [...restUnsealed, ...restAny]) {
      if (picked.length >= 5) break;
      if (!pickedIds.has(item.id)) {
        picked.push(item);
        pickedIds.add(item.id);
      }
    }

    if (picked.length === 0) {
      showToast('4冊の問題がまだ登録されていません', 'danger');
      return;
    }

    ui.mix5 = {
      active: true,
      queueIds: shuffleArray(picked).map((w) => w.id),
      index: 0,
      correct: 0,
      finished: false,
    };
    ui.quizAnswered = false;
    renderWeaknessSection();
    showToast(`⚡ サクッと${ui.mix5.queueIds.length}問（全4冊ミックス）開始！`, 'success');
  }

  function exitQuickMix5() {
    ui.mix5.active = false;
    ui.mix5.finished = false;
    ui.mix5.queueIds = [];
    ui.mix5.index = 0;
    ui.mix5.correct = 0;
  }

  function getFilteredWeaknesses() {
    const f = ui.weaknessFilter;
    return state.weaknesses.filter((w) => {
      if (f === 'all') return true;
      if (f === 'active') return w.status !== 'mastered';
      if (f === 'mastered') return w.status === 'mastered';
      if (f.startsWith('book:')) {
        return w.book === f.slice(5);
      }
      return w.category === f;
    });
  }

  function getCurrentQuizItem() {
    if (ui.mix5.active) {
      const id = ui.mix5.queueIds[ui.mix5.index];
      return state.weaknesses.find((w) => w.id === id) || null;
    }
    const filtered = getFilteredWeaknesses();
    if (filtered.length === 0) return null;
    if (ui.quizIndex >= filtered.length) ui.quizIndex = 0;
    return filtered[ui.quizIndex];
  }

  function statusMeta(status) {
    if (status === 'mastered') return { label: 'SEALED', cls: 'badge-mastered' };
    if (status === 'reviewing') return { label: '解析中', cls: 'badge-reviewing' };
    return { label: '未封印', cls: 'badge-weak' };
  }

  function renderSealPipsHtml(streak, status) {
    const litCount = status === 'mastered' ? 3 : Math.min(3, streak || 0);
    const pips = [0, 1, 2]
      .map((i) => `<span class="seal-pip ${i < litCount ? 'lit' : ''}">◆</span>`)
      .join('');
    const label = status === 'mastered' ? 'SEALED' : `${litCount}/3 連続正解で掌握`;
    return `<span class="seal-pips">${pips}</span><span>${label}</span>`;
  }

  function updateComboBadge() {
    const el = document.getElementById('quizComboBadge');
    if (!el) return;
    if (ui.quizCombo >= 2) {
      el.textContent = `${ui.quizCombo} COMBO`;
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
    }
  }

  function renderWeaknessSection() {
    const mixBtn = document.getElementById('btnQuickMix5');
    if (mixBtn) mixBtn.classList.toggle('active', ui.mix5.active);

    document.querySelectorAll('.filter-pill[data-wfilter]').forEach((btn) => {
      btn.classList.toggle('active', !ui.mix5.active && btn.dataset.wfilter === ui.weaknessFilter);
    });

    updateComboBadge();

    const filtered = getFilteredWeaknesses();
    const listItems = ui.mix5.active
      ? ui.mix5.queueIds.map((id) => state.weaknesses.find((w) => w.id === id)).filter(Boolean)
      : filtered;
    document.getElementById('weaknessListCount').textContent = `${listItems.length}件`;

    const quizBox = document.getElementById('quizContainer');
    quizBox.className = 'quiz-box';

    if (ui.mix5.active && ui.mix5.finished) {
      const total = ui.mix5.queueIds.length;
      const score = ui.mix5.correct;
      const rankMsg = score === total
        ? '✦ PERFECT CLEAR — 全問完全掌握！'
        : score >= Math.ceil(total * 0.6)
          ? '✦ MISSION COMPLETE — 順調に攻略中！'
          : '⚠ 弱点を発見！解説を見直して再詠唱しよう';
      quizBox.classList.add(score === total ? 'fx-sealed' : 'fx-critical');
      quizBox.innerHTML = `
        <div class="mix5-summary-box">
          <div class="mini-badge badge-book-kinfre">⚡ サクッと5問（全4冊ミックス）完了</div>
          <div class="mix5-score-big">${score} / ${total}</div>
          <p class="card-subtitle">${rankMsg}</p>
          <div class="mix5-summary-actions">
            <button type="button" id="btnRetryMix5" class="btn btn-primary btn-sm">⚡ もう5問挑戦する</button>
            <button type="button" id="btnExitMix5" class="btn btn-secondary btn-sm">通常演習に戻る</button>
          </div>
        </div>
      `;
    } else {
      const item = getCurrentQuizItem();
      if (!item) {
        quizBox.innerHTML = `<div class="empty-state">この条件に一致する弱点はありません。「＋ 登録」または「📄 取込」から追加できます。</div>`;
      } else {
        const cat = CATEGORIES[item.category] || CATEGORIES.vocab;
        const book = BOOKS[item.book] || BOOKS.other;
        const st = statusMeta(item.status);
        const letters = ['A', 'B', 'C', 'D'];
        const curNum = ui.mix5.active ? ui.mix5.index + 1 : ui.quizIndex + 1;
        const totNum = ui.mix5.active ? ui.mix5.queueIds.length : filtered.length;
        const nextBtnLabel = ui.mix5.active && ui.mix5.index + 1 >= ui.mix5.queueIds.length
          ? '結果を見る →'
          : '次の問題へ →';

        quizBox.innerHTML = `
          ${ui.mix5.active ? `
            <div class="mix5-header-bar">
              <span>⚡ サクッと5問（全4冊ミックス）</span>
              <span>${curNum} / ${totNum}</span>
            </div>
          ` : ''}
          <div class="quiz-top-meta">
            <div class="quiz-badges">
              <span class="mini-badge ${book.badgeClass}">${book.label}</span>
              <span class="mini-badge badge-${cat.key}">${cat.icon} ${cat.shortLabel}</span>
              <span class="mini-badge">${escapeHtml(item.part)}</span>
              <span class="mini-badge ${st.cls}" id="quizStatusBadge">${st.label}</span>
            </div>
            <span class="muted-count">${curNum} / ${totNum}</span>
          </div>
          <div class="seal-progress-row" id="quizSealProgress">
            ${renderSealPipsHtml(item.correctStreak, item.status)}
          </div>
          <p class="quiz-question">${escapeHtml(item.question)}</p>
          <div class="quiz-options">
            ${item.options.map((opt, idx) => `
              <button type="button" class="quiz-opt-btn" data-quiz-choice="${idx}">
                <span class="opt-key">${letters[idx]}</span>
                <span>${escapeHtml(opt)}</span>
              </button>
            `).join('')}
          </div>
          <div id="quizBattleBanner" class="battle-banner hidden"></div>
          <div id="quizExplanationBox" class="quiz-explanation hidden"></div>
          <div class="quiz-footer-actions">
            <select id="quizStatusSelect" class="select-field select-sm" data-status-id="${item.id}" aria-label="習熟度ステータス">
              <option value="weak" ${item.status === 'weak' ? 'selected' : ''}>🔴 未封印（弱点）</option>
              <option value="reviewing" ${item.status === 'reviewing' ? 'selected' : ''}>🟡 解析中（復習）</option>
              <option value="mastered" ${item.status === 'mastered' ? 'selected' : ''}>🟢 SEALED（掌握）</option>
            </select>
            <button type="button" id="btnNextQuiz" class="btn btn-secondary btn-sm">${nextBtnLabel}</button>
          </div>
        `;
        ui.quizAnswered = false;
      }
    }

    const listEl = document.getElementById('weaknessList');
    if (listItems.length === 0) {
      listEl.innerHTML = `<div class="empty-state">表示する項目がありません</div>`;
      return;
    }

    listEl.innerHTML = listItems.map((w, idx) => {
      const book = BOOKS[w.book] || BOOKS.other;
      const st = statusMeta(w.status);
      const streakText = w.status === 'mastered' ? '◆◆◆' : `${'◆'.repeat(Math.min(3, w.correctStreak || 0))}${'◇'.repeat(Math.max(0, 3 - (w.correctStreak || 0)))}`;
      return `
        <div class="weakness-row">
          <div class="weakness-row-top">
            <div class="quiz-badges">
              <span class="mini-badge ${book.badgeClass}">${book.label}</span>
              <span class="mini-badge">${escapeHtml(w.part)}</span>
              <span class="mini-badge ${st.cls}">${st.label}</span>
              <span class="muted-count">${streakText}</span>
            </div>
            <div class="log-actions">
              <button type="button" class="icon-btn" data-jump-quiz="${idx}" title="この問題に挑む">▶</button>
              <button type="button" class="icon-btn del" data-del-weakness="${w.id}" title="削除">🗑</button>
            </div>
          </div>
          <p class="weakness-row-q">${escapeHtml(w.question)}</p>
        </div>
      `;
    }).join('');
  }

  function handleQuizChoice(choiceIdx) {
    if (ui.quizAnswered) return;
    const item = getCurrentQuizItem();
    if (!item) return;

    ui.quizAnswered = true;
    const isCorrect = choiceIdx === item.answer;
    const cat = CATEGORIES[item.category] || CATEGORIES.vocab;
    const quizBox = document.getElementById('quizContainer');
    const bannerEl = document.getElementById('quizBattleBanner');
    const expBox = document.getElementById('quizExplanationBox');
    const sealRow = document.getElementById('quizSealProgress');
    const statusSelect = document.getElementById('quizStatusSelect');
    const statusBadge = document.getElementById('quizStatusBadge');

    const today = todayKey();
    state.answerLogs[today] = (state.answerLogs[today] || 0) + 1;

    document.querySelectorAll('.quiz-opt-btn').forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === item.answer) btn.classList.add('correct');
      else if (idx === choiceIdx && !isCorrect) btn.classList.add('wrong');
    });

    quizBox.classList.remove('fx-critical', 'fx-combo', 'fx-sealed', 'fx-counter');
    bannerEl.className = 'battle-banner';

    if (isCorrect) {
      if (ui.mix5.active) ui.mix5.correct += 1;
      ui.quizCombo += 1;
      item.correctStreak = (item.correctStreak || 0) + 1;

      if (item.correctStreak >= 3) {
        item.status = 'mastered';
        quizBox.classList.add('fx-sealed');
        bannerEl.classList.add('banner-sealed');
        bannerEl.innerHTML = `
          <span>✦ SEALED — 弱点を完全掌握</span>
          <span class="battle-tag-mono">3連勝撃破</span>
        `;
        if (statusSelect) statusSelect.value = 'mastered';
        if (statusBadge) {
          statusBadge.textContent = 'SEALED';
          statusBadge.className = 'mini-badge badge-mastered';
        }
      } else {
        if (item.status === 'weak' && item.correctStreak === 2) {
          item.status = 'reviewing';
          if (statusSelect) statusSelect.value = 'reviewing';
          if (statusBadge) {
            statusBadge.textContent = '解析中';
            statusBadge.className = 'mini-badge badge-reviewing';
          }
        }
        quizBox.classList.add(ui.quizCombo >= 2 ? 'fx-combo' : 'fx-critical');
        bannerEl.classList.add('banner-critical');
        const rightTag = ui.quizCombo >= 2 ? `${ui.quizCombo} COMBO` : `封印 ${item.correctStreak}/3`;
        bannerEl.innerHTML = `
          <span>✦ CRITICAL — ${cat.skillName}</span>
          <span class="battle-tag-mono">${rightTag}</span>
        `;
      }
    } else {
      ui.quizCombo = 0;
      item.correctStreak = 0;
      if (item.status === 'mastered') {
        item.status = 'reviewing';
        if (statusSelect) statusSelect.value = 'reviewing';
        if (statusBadge) {
          statusBadge.textContent = '解析中';
          statusBadge.className = 'mini-badge badge-reviewing';
        }
      }
      quizBox.classList.add('fx-counter');
      bannerEl.classList.add('banner-counter');
      bannerEl.innerHTML = `
        <span>⚠ 反撃を受けた…（要再詠唱）</span>
        <span class="battle-tag-mono">STREAK RESET</span>
      `;
    }

    saveState();
    updateComboBadge();
    if (sealRow) sealRow.innerHTML = renderSealPipsHtml(item.correctStreak, item.status);

    expBox.classList.remove('hidden');
    expBox.innerHTML = `${escapeHtml(item.explanation || '解説は登録されていません。')}`;

    renderBossAndHome();
    renderBookProgressStats();
    renderHeatmap();
  }

  // ==================== memo.txt Parser & Importer ====================
  function importMemoTxtFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const lines = text.split(/\r?\n/);
      const existingQuestions = new Set(state.weaknesses.map((w) => w.question.trim().toLowerCase()));
      const letterIdx = { A: 0, B: 1, C: 2, D: 3 };
      let added = 0;
      let skipped = 0;

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;
        const m = line.match(/^\[(銀フレ|金フレ|でる400|でる1000|刻印)\]\s*(.+)$/);
        if (!m) continue;

        const bookKey = BOOK_TAG_MAP[m[1]] || 'other';
        const parts = m[2].split('|').map((s) => s.trim());
        if (parts.length < 4) continue;

        const part = parts[0] || 'Part 5';
        const question = parts[1];
        const options = parts[2].split('/').map((s) => s.trim()).filter(Boolean);
        const ansLetter = (parts[3] || 'A').toUpperCase().slice(0, 1);
        const explanation = parts[4] || '';

        if (!question || options.length !== 4 || letterIdx[ansLetter] === undefined) continue;
        if (existingQuestions.has(question.toLowerCase())) {
          skipped++;
          continue;
        }

        state.weaknesses.unshift({
          id: uid('w'),
          book: bookKey,
          category: BOOKS[bookKey].category,
          part,
          question,
          options,
          answer: letterIdx[ansLetter],
          explanation,
          status: 'weak',
          correctStreak: 0,
        });
        existingQuestions.add(question.toLowerCase());
        added++;
      }

      if (added > 0) {
        saveState();
        exitQuickMix5();
        renderAll();
        showToast(`📄 memo.txt から ${added}問を取り込みました${skipped ? `（重複スキップ ${skipped}件）` : ''}`, 'success');
      } else if (skipped > 0) {
        showToast(`すでに登録済みの問題のみでした（重複 ${skipped}件）`);
      } else {
        showToast('取り込み可能な [タグ] 形式の行が見つかりませんでした', 'danger');
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  // ==================== Backup (JSON Export / Import / Demo / Reset) ====================
  function buildBackupPayload() {
    return {
      app: 'toeic_weakness_app',
      version: 1,
      migrated4Books: true,
      exportedAt: new Date().toISOString(),
      studyLogs: state.studyLogs,
      answerLogs: state.answerLogs,
      weaknesses: state.weaknesses,
    };
  }

  function exportJsonFile() {
    const payload = buildBackupPayload();
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `toeic_weakness_backup_${todayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('勉強時間ログを含むJSONバックアップを書き出しました', 'success');
  }

  async function copyJsonToClipboard() {
    const json = JSON.stringify(buildBackupPayload(), null, 2);
    try {
      await navigator.clipboard.writeText(json);
      showToast('バックアップJSONをクリップボードにコピーしました', 'success');
    } catch {
      showToast('クリップボードへのコピーに失敗しました', 'danger');
    }
  }

  function importJsonFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Invalid JSON structure');
        }
        const currentTimer = state.activeTimer;
        state = normalizeState({
          ...parsed,
          activeTimer: parsed.activeTimer || currentTimer,
        });
        saveState();
        renderAll();
        showToast('魔導書JSONを復元しました！（勉強時間ログ連携済み）', 'success');
      } catch (err) {
        console.error(err);
        showToast('JSONファイルの形式が正しくありません', 'danger');
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  function loadDemoData() {
    if (!confirm('直近14日間のデモ勉強時間・回答データを追加しますか？（現在のデータに上書きされます）')) {
      return;
    }
    const demoStudyLogs = {};
    const demoAnswerLogs = {};
    const pattern = [
      { v: 60, g: 60, r: 60, a: 16 },
      { v: 45, g: 60, r: 30, a: 10 },
      { v: 60, g: 45, r: 60, a: 12 },
      { v: 30, g: 30, r: 30, a: 6 },
      { v: 60, g: 60, r: 75, a: 18 },
      { v: 60, g: 60, r: 60, a: 15 },
      { v: 45, g: 45, r: 30, a: 8 },
      { v: 60, g: 60, r: 45, a: 14 },
      { v: 30, g: 60, r: 60, a: 9 },
      { v: 60, g: 75, r: 60, a: 20 },
      { v: 45, g: 30, r: 45, a: 7 },
      { v: 60, g: 60, r: 60, a: 15 },
      { v: 75, g: 60, r: 60, a: 17 },
      { v: 45, g: 60, r: 30, a: 11 },
    ];

    pattern.forEach((p, i) => {
      const offset = -(pattern.length - 1 - i);
      const k = offsetDateKey(offset);
      demoStudyLogs[k] = [
        { id: uid('sl'), category: 'vocab', minutes: p.v, memo: '金フレ 復習', createdAt: Date.now() - (20 - i) * 3600000 },
        { id: uid('sl'), category: 'grammar', minutes: p.g, memo: 'でる1000 Part5', createdAt: Date.now() - (20 - i) * 3500000 },
        { id: uid('sl'), category: 'review', minutes: p.r, memo: '公式問題集 音読', createdAt: Date.now() - (20 - i) * 3400000 },
      ];
      demoAnswerLogs[k] = p.a;
    });

    for (let d = 15; d <= 40; d += 2) {
      const k = offsetDateKey(-d);
      demoStudyLogs[k] = [
        { id: uid('sl'), category: 'vocab', minutes: 45, memo: '金フレ 暗記', createdAt: Date.now() - d * 86400000 },
        { id: uid('sl'), category: 'grammar', minutes: 45, memo: 'でる1000 演習', createdAt: Date.now() - d * 86400000 },
      ];
      demoAnswerLogs[k] = (d % 5) * 3 + 2;
    }

    state.studyLogs = demoStudyLogs;
    state.answerLogs = demoAnswerLogs;
    saveState();
    renderAll();
    showToast('デモ戦果データを展開しました！ボスHPや称号を確認できます', 'success');
  }

  function resetAllData() {
    if (!confirm('すべての勉強時間・回答ログ・カスタム弱点を初期化しますか？この操作は取り消せません。')) {
      return;
    }
    state = createFreshState();
    ui.quizCombo = 0;
    saveState();
    renderAll();
    showToast('データを初期化しました', 'danger');
  }

  // ==================== Navigation & Modals ====================
  function switchTab(tabName) {
    ui.activeTab = tabName;
    document.querySelectorAll('.tab-view').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${tabName}`);
    });
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  function openEditLogModal(logId) {
    const all = getAllStudyEntriesSorted();
    const target = all.find((e) => e.id === logId);
    if (!target) return;

    document.getElementById('editLogId').value = target.id;
    document.getElementById('editLogDate').value = target.date;
    document.getElementById('editLogCategory').value = target.category;
    document.getElementById('editLogMinutes').value = target.minutes;
    document.getElementById('editLogMemo').value = target.memo || '';
    openModal('editLogModal');
  }

  // ==================== Toast ====================
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    const cls = type === 'success'
      ? 'toast-success'
      : type === 'damage'
        ? 'toast-damage'
        : type === 'danger'
          ? 'toast-danger'
          : '';
    el.className = `toast ${cls}`.trim();
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2600);
  }

  // ==================== Render All ====================
  function renderAll() {
    renderBossAndHome();
    renderTimerUI();
    renderStudyHistory();
    renderBookProgressStats();
    render14DayBarChart();
    renderHeatmap();
    renderWeaknessSection();
  }

  // ==================== Event Wiring ====================
  function initEvents() {
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.goto));
    });
    document.getElementById('headerTimerPill').addEventListener('click', () => switchTab('study'));

    // Timer category selector
    document.querySelectorAll('#timerCatSelector .cat-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeTimer.category = btn.dataset.cat;
        saveState();
        renderTimerUI();
      });
    });

    // Timer controls
    document.getElementById('btnTimerStartPause').addEventListener('click', startOrPauseTimer);
    document.getElementById('btnTimerFinish').addEventListener('click', finishAndSaveTimer);
    document.getElementById('btnTimerReset').addEventListener('click', resetTimer);
    document.getElementById('timerMemoInput').addEventListener('input', (e) => {
      state.activeTimer.memo = e.target.value.slice(0, 80);
      saveState();
    });

    // Manual category selector
    document.querySelectorAll('#manualCatSelector .cat-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.manualCategory = btn.dataset.cat;
        document.querySelectorAll('#manualCatSelector .cat-chip').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
      });
    });

    // Manual date controls
    const dateInput = document.getElementById('manualDateInput');
    dateInput.value = todayKey();
    document.getElementById('btnDateToday').addEventListener('click', () => {
      dateInput.value = todayKey();
    });
    document.getElementById('btnDateYesterday').addEventListener('click', () => {
      dateInput.value = offsetDateKey(-1);
    });

    // Quick +15 / +30 / +60 buttons
    document.querySelectorAll('[data-add-min]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mins = Number(btn.dataset.addMin);
        const memo = document.getElementById('manualMemoInput').value.trim();
        addStudyLog(dateInput.value || todayKey(), ui.manualCategory, mins, memo);
        document.getElementById('manualMemoInput').value = '';
      });
    });

    // Custom manual form
    document.getElementById('manualCustomForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const minInput = document.getElementById('manualMinutesInput');
      const mins = Number(minInput.value);
      if (!mins || mins < 1) {
        showToast('1分以上の数値を入力してください', 'danger');
        return;
      }
      const memo = document.getElementById('manualMemoInput').value.trim();
      addStudyLog(dateInput.value || todayKey(), ui.manualCategory, mins, memo);
      minInput.value = '';
      document.getElementById('manualMemoInput').value = '';
    });

    // Study log filter & list delegation
    document.getElementById('logFilterSelect').addEventListener('change', renderStudyHistory);
    document.getElementById('studyLogList').addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-log]');
      if (editBtn) {
        openEditLogModal(editBtn.dataset.editLog);
        return;
      }
      const delBtn = e.target.closest('[data-del-log]');
      if (delBtn) {
        if (confirm('この攻略ログを削除しますか？')) {
          deleteStudyLog(delBtn.dataset.delLog);
        }
      }
    });

    // Edit Log Modal
    document.getElementById('editLogForm').addEventListener('submit', (e) => {
      e.preventDefault();
      updateStudyLog(
        document.getElementById('editLogId').value,
        document.getElementById('editLogDate').value,
        document.getElementById('editLogCategory').value,
        document.getElementById('editLogMinutes').value,
        document.getElementById('editLogMemo').value
      );
      closeModal('editLogModal');
    });
    document.getElementById('btnModalDeleteLog').addEventListener('click', () => {
      const id = document.getElementById('editLogId').value;
      if (confirm('この攻略ログを削除しますか？')) {
        deleteStudyLog(id);
        closeModal('editLogModal');
      }
    });

    // Bar chart tap delegation
    document.getElementById('barChartContainer').addEventListener('click', (e) => {
      const grp = e.target.closest('[data-bar-date]');
      if (!grp) return;
      ui.selectedBarDate = grp.dataset.barDate;
      render14DayBarChart();
    });

    // Heatmap mode toggle & cell tap
    document.querySelectorAll('#heatmapModeToggle .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.heatmapMode = btn.dataset.mode;
        renderHeatmap();
      });
    });
    document.getElementById('heatmapGrid').addEventListener('click', (e) => {
      const cell = e.target.closest('[data-hm-date]');
      if (!cell) return;
      ui.selectedHeatmapDate = cell.dataset.hmDate;
      renderHeatmap();
    });

    // Quick 5-Question Mix button & memo.txt import
    document.getElementById('btnQuickMix5').addEventListener('click', startQuickMix5);
    document.getElementById('importMemoInput').addEventListener('change', (e) => {
      importMemoTxtFile(e.target.files[0]);
      e.target.value = '';
    });

    // Book progress gauges click -> jump to book filter in Weakness Drill
    document.getElementById('bookProgressGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-jump-book]');
      if (!btn) return;
      exitQuickMix5();
      ui.weaknessFilter = `book:${btn.dataset.jumpBook}`;
      ui.quizIndex = 0;
      switchTab('weakness');
      renderWeaknessSection();
    });

    // Weakness filters
    document.querySelectorAll('.filter-pill[data-wfilter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        exitQuickMix5();
        ui.weaknessFilter = btn.dataset.wfilter;
        ui.quizIndex = 0;
        renderWeaknessSection();
      });
    });

    // Quiz container delegation
    document.getElementById('quizContainer').addEventListener('click', (e) => {
      const optBtn = e.target.closest('[data-quiz-choice]');
      if (optBtn) {
        handleQuizChoice(Number(optBtn.dataset.quizChoice));
        return;
      }
      if (e.target.closest('#btnRetryMix5')) {
        startQuickMix5();
        return;
      }
      if (e.target.closest('#btnExitMix5')) {
        exitQuickMix5();
        renderWeaknessSection();
        return;
      }
      if (e.target.closest('#btnNextQuiz')) {
        if (ui.mix5.active) {
          if (ui.mix5.index + 1 >= ui.mix5.queueIds.length) {
            ui.mix5.finished = true;
          } else {
            ui.mix5.index += 1;
          }
          renderWeaknessSection();
          return;
        }
        const filtered = getFilteredWeaknesses();
        if (filtered.length > 0) {
          ui.quizIndex = (ui.quizIndex + 1) % filtered.length;
          renderWeaknessSection();
        }
      }
    });

    document.getElementById('quizContainer').addEventListener('change', (e) => {
      if (e.target.id === 'quizStatusSelect') {
        const wId = e.target.dataset.statusId;
        const target = state.weaknesses.find((w) => w.id === wId);
        if (target) {
          target.status = e.target.value;
          if (target.status === 'mastered') target.correctStreak = Math.max(3, target.correctStreak || 0);
          else if (target.status === 'weak') target.correctStreak = 0;
          saveState();
          renderBossAndHome();
          renderBookProgressStats();
          renderWeaknessSection();
          showToast('封印ステータスを更新しました', 'success');
        }
      }
    });

    // Weakness list delegation
    document.getElementById('weaknessList').addEventListener('click', (e) => {
      const jumpBtn = e.target.closest('[data-jump-quiz]');
      if (jumpBtn) {
        const idx = Number(jumpBtn.dataset.jumpQuiz);
        if (ui.mix5.active) {
          ui.mix5.index = idx;
          ui.mix5.finished = false;
        } else {
          ui.quizIndex = idx;
        }
        renderWeaknessSection();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const delBtn = e.target.closest('[data-del-weakness]');
      if (delBtn) {
        if (confirm('この弱点問題を削除しますか？')) {
          const delId = delBtn.dataset.delWeakness;
          state.weaknesses = state.weaknesses.filter((w) => w.id !== delId);
          if (ui.mix5.active) {
            ui.mix5.queueIds = ui.mix5.queueIds.filter((id) => id !== delId);
            if (ui.mix5.queueIds.length === 0) exitQuickMix5();
            else if (ui.mix5.index >= ui.mix5.queueIds.length) ui.mix5.index = 0;
          }
          saveState();
          renderAll();
          showToast('弱点問題を削除しました', 'danger');
        }
      }
    });

    // Add weakness modal
    document.getElementById('btnOpenAddWeakness').addEventListener('click', () => openModal('addWeaknessModal'));
    document.getElementById('addWeaknessForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const bookKey = document.getElementById('newWBook').value;
      const bookObj = BOOKS[bookKey] || BOOKS.other;
      state.weaknesses.unshift({
        id: uid('w'),
        book: bookObj.key,
        category: bookObj.category,
        part: document.getElementById('newWPart').value,
        question: document.getElementById('newWQuestion').value.trim(),
        options: [
          document.getElementById('newWOptA').value.trim(),
          document.getElementById('newWOptB').value.trim(),
          document.getElementById('newWOptC').value.trim(),
          document.getElementById('newWOptD').value.trim(),
        ],
        answer: Number(document.getElementById('newWAnswer').value),
        explanation: document.getElementById('newWExplanation').value.trim(),
        status: 'weak',
        correctStreak: 0,
      });
      saveState();
      e.target.reset();
      closeModal('addWeaknessModal');
      exitQuickMix5();
      ui.weaknessFilter = FOUR_BOOK_KEYS.includes(bookObj.key) ? `book:${bookObj.key}` : 'active';
      ui.quizIndex = 0;
      renderAll();
      showToast(`【${bookObj.label}】に新しい弱点を登録しました`, 'success');
    });

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll('.modal-overlay').forEach((overlay) => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal(overlay.id);
      });
    });

    // Backup buttons
    document.getElementById('btnExportJson').addEventListener('click', exportJsonFile);
    document.getElementById('btnCopyJson').addEventListener('click', copyJsonToClipboard);
    document.getElementById('importJsonInput').addEventListener('change', (e) => {
      importJsonFile(e.target.files[0]);
      e.target.value = '';
    });
    document.getElementById('btnLoadDemo').addEventListener('click', loadDemoData);
    document.getElementById('btnResetAll').addEventListener('click', resetAllData);
  }

  // ==================== Bootstrap ====================
  document.addEventListener('DOMContentLoaded', () => {
    initEvents();
    renderAll();
  });
})();
