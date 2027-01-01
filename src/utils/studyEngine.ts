import { EXAM_SECTIONS } from '../config/examConfig';
import {
  createDynamicInstanceId,
  DYNAMIC_JOURNAL_TEMPLATES,
} from '../data/dynamicJournalTemplates';
import {
  createDynamicTableInstanceId,
  DYNAMIC_TABLE_TEMPLATES,
} from '../data/dynamicTableTemplates';
import { JOURNAL_QUESTIONS, resolveJournalQuestion } from '../data/journalQuestions';
import {
  ALL_TABLE_UNITS,
  Q2_FULL_SETS,
  Q3_FULL_SETS,
  Q4_FULL_SETS,
  Q5_FULL_SETS,
  resolveTableUnit,
} from '../data/tableUnits';
import type {
  AttemptRecord,
  Difficulty,
  MockExamRecord,
  MockExamSet,
  QuickSubjectMode,
  ReviewItem,
  SectionType,
  SubjectType,
  TableUnit,
} from '../types';
import {
  computeWeakestQ1Topic,
  getLocalDateKey,
} from './studyStats';

export * from './studyStats';

function shuffleWithRng<T>(arr: T[], rng: () => number = Math.random): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * 日付キー（YYYY-MM-DD）から、今日の仕訳5題の商業・工業配分を返す。
 * 偶数日：商業3＋工業2 ／ 奇数日：商業2＋工業3
 */
export function getDailySubjectQuota(dateKey: string): Record<SubjectType, number> {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  let dayNum = 0;
  if (m) {
    dayNum = Math.floor(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86400000);
  } else {
    dayNum = Math.floor(Date.now() / 86400000);
  }
  return dayNum % 2 === 0
    ? { 商業簿記: 3, 工業簿記: 2 }
    : { 商業簿記: 2, 工業簿記: 3 };
}

export interface DailyQueueOptions {
  now?: number;
  dateKey?: string;
  rng?: () => number;
}

function getAttemptSubject(a: AttemptRecord): SubjectType | undefined {
  if (a.subject === '商業簿記' || a.subject === '工業簿記') return a.subject;
  const j = resolveJournalQuestion(a.questionId);
  if (j) return j.subject;
  const t = resolveTableUnit(a.questionId);
  if (t) return t.subject;
  if (a.section === 'q1' || a.section === 'q2' || a.section === 'q3') return '商業簿記';
  if (a.section === 'q4' || a.section === 'q5') return '工業簿記';
  return undefined;
}

/**
 * サクッと一題で次に狙う科目を決定する。
 * おまかせ（auto）の場合は、直前のサクッと一題と反対の科目を返す。
 */
export function resolveQuickTargetSubject(
  attempts: AttemptRecord[],
  mode: QuickSubjectMode = 'auto'
): SubjectType {
  if (mode === '商業簿記' || mode === '工業簿記') return mode;
  let latest: AttemptRecord | undefined;
  for (const a of attempts) {
    if (a.mode !== 'quick') continue;
    if (!latest || a.timestamp >= latest.timestamp) {
      latest = a;
    }
  }
  if (!latest) return '商業簿記';
  const prevSubject = getAttemptSubject(latest);
  return prevSubject === '商業簿記' ? '工業簿記' : '商業簿記';
}

/**
 * サクッと一題用の短い計算・表問題（空欄3つ以内・ミニ問題）を返す。
 */
export function getQuickShortCalcUnits(subject?: SubjectType): TableUnit[] {
  return ALL_TABLE_UNITS.filter(
    (u) => !u.isFullSet && u.blanks.length <= 3 && (!subject || u.subject === subject)
  );
}

/**
 * 苦手分野3題（履歴が足りない場合は未出題の仕訳3題を自動選出）
 * ※段階2で商業・工業両方の仕訳を拡充後に本運用
 */
export function buildTargetedFiveQueue(
  attempts: AttemptRecord[],
  reviewQueue: ReviewItem[],
  excludeIds?: Set<string>
): {
  kind: 'weak' | 'unattempted';
  title: string;
  topic: string | null;
  rate: number | null;
  queue: { section: 'q1' | 'q4'; id: string }[];
} {
  if (JOURNAL_QUESTIONS.length === 0) {
    return {
      kind: 'unattempted',
      title: '未出題の仕訳3題（問題準備中）',
      topic: null,
      rate: null,
      queue: [],
    };
  }

  const weak = computeWeakestQ1Topic(attempts);
  const now = Date.now();
  const dueIds = new Set(
    reviewQueue
      .filter((r) => (r.section === 'q1' || r.section === 'q4') && r.nextReviewAt <= now)
      .map((r) => r.questionId)
  );
  const lastAttemptAt = new Map<string, number>();
  const lastCorrectMap = new Map<string, boolean>();
  for (const a of attempts) {
    if (a.section !== 'q1' && a.section !== 'q4') continue;
    const prevTs = lastAttemptAt.get(a.questionId) ?? -1;
    if (a.timestamp >= prevTs) {
      lastAttemptAt.set(a.questionId, a.timestamp);
      lastCorrectMap.set(a.questionId, a.isCorrect);
    }
  }

  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  if (weak) {
    const inTopicAll = JOURNAL_QUESTIONS.filter((q) => q.topic === weak.topic);
    const inTopic =
      excludeIds && excludeIds.size > 0
        ? inTopicAll.filter((q) => !excludeIds.has(q.id))
        : inTopicAll;
    const pool = inTopic.length >= 3 ? inTopic : inTopicAll;

    const wrongOrDue = shuffle(
      pool.filter((q) => dueIds.has(q.id) || lastCorrectMap.get(q.id) === false)
    );
    const unattempted = shuffle(pool.filter((q) => !lastAttemptAt.has(q.id)));
    const olderAttempted = pool
      .filter(
        (q) =>
          lastAttemptAt.has(q.id) &&
          !dueIds.has(q.id) &&
          lastCorrectMap.get(q.id) !== false
      )
      .sort((a, b) => (lastAttemptAt.get(a.id) ?? 0) - (lastAttemptAt.get(b.id) ?? 0));

    const picked: typeof pool = [];
    const seen = new Set<string>();
    for (const q of [...wrongOrDue, ...unattempted, ...olderAttempted]) {
      if (picked.length >= 3) break;
      if (seen.has(q.id)) continue;
      seen.add(q.id);
      picked.push(q);
    }

    return {
      kind: 'weak',
      title: `苦手克服：${weak.topic} 3題`,
      topic: weak.topic,
      rate: weak.rate,
      queue: picked.map((q) => ({ section: q.section, id: q.id })),
    };
  }

  const eligible =
    excludeIds && excludeIds.size > 0
      ? JOURNAL_QUESTIONS.filter((q) => !excludeIds.has(q.id))
      : JOURNAL_QUESTIONS;
  const basePool = eligible.length >= 3 ? eligible : JOURNAL_QUESTIONS;
  const unattempted = shuffle(basePool.filter((q) => !lastAttemptAt.has(q.id)));
  const olderAttempted = basePool
    .filter((q) => lastAttemptAt.has(q.id))
    .sort((a, b) => (lastAttemptAt.get(a.id) ?? 0) - (lastAttemptAt.get(b.id) ?? 0));
  const picked = [...unattempted, ...olderAttempted].slice(0, 3);

  return {
    kind: 'unattempted',
    title: '未出題の仕訳3題',
    topic: null,
    rate: null,
    queue: picked.map((q) => ({ section: q.section, id: q.id })),
  };
}

export const DAILY_MAX_REVIEWS = 3;
export const DAILY_MIN_UNATTEMPTED = 2;

/**
 * 今日の仕訳5題
 * - 日ごとに「商業3＋工業2」と「商業2＋工業3」を交互に出題
 * - 復習期限の問題（nextReviewAt <= now）は1日最大3問まで優先（あふれた復習は期限が古い順に翌日以降へ回す）
 * - 未回答の問題があるうちは、2問以上を未回答から出題する
 * - 同じ日の5題に、同じカテゴリを2問入れない
 */
export function buildDailyFiveJournalQueue(
  attempts: AttemptRecord[],
  reviewQueue: ReviewItem[],
  excludeIds?: Set<string>,
  options?: DailyQueueOptions
): { section: 'q1' | 'q4'; id: string }[] {
  if (JOURNAL_QUESTIONS.length === 0 && DYNAMIC_JOURNAL_TEMPLATES.length === 0) {
    return [];
  }

  const now = options?.now ?? Date.now();
  const todayKey = options?.dateKey ?? getLocalDateKey(now);
  const rng = options?.rng ?? Math.random;
  const quota = getDailySubjectQuota(todayKey);

  const dueAtMap = new Map<string, number>();
  for (const r of reviewQueue) {
    if ((r.section === 'q1' || r.section === 'q4') && r.nextReviewAt <= now) {
      const prev = dueAtMap.get(r.questionId);
      if (prev === undefined || r.nextReviewAt < prev) {
        dueAtMap.set(r.questionId, r.nextReviewAt);
      }
    }
  }

  const answeredTodayIds = new Set<string>();
  const lastAttemptAt = new Map<string, number>();
  for (const a of attempts) {
    if (a.section !== 'q1' && a.section !== 'q4') continue;
    if (getLocalDateKey(a.timestamp) === todayKey) {
      answeredTodayIds.add(a.questionId);
    }
    const prevTs = lastAttemptAt.get(a.questionId) ?? -1;
    if (a.timestamp > prevTs) lastAttemptAt.set(a.questionId, a.timestamp);
  }

  const getPool = (subject: SubjectType, need: number) => {
    const allForSubject = JOURNAL_QUESTIONS.filter((q) => q.subject === subject);
    const eligible =
      excludeIds && excludeIds.size > 0
        ? allForSubject.filter((q) => !excludeIds.has(q.id))
        : allForSubject;
    return eligible.length >= need ? eligible : allForSubject;
  };

  const pools: Record<SubjectType, typeof JOURNAL_QUESTIONS> = {
    商業簿記: getPool('商業簿記', quota.商業簿記),
    工業簿記: getPool('工業簿記', quota.工業簿記),
  };

  const usedIds = new Set<string>();
  const usedCategories = new Set<string>();
  const picked: { section: 'q1' | 'q4'; id: string }[] = [];
  const rem: Record<SubjectType, number> = {
    商業簿記: quota.商業簿記,
    工業簿記: quota.工業簿記,
  };

  // Determine how many unattempted items are available per subject (respecting quota cap)
  const unattemptedBySubject: Record<SubjectType, typeof JOURNAL_QUESTIONS> = {
    商業簿記: shuffleWithRng(
      pools.商業簿記.filter((q) => !lastAttemptAt.has(q.id)),
      rng
    ),
    工業簿記: shuffleWithRng(
      pools.工業簿記.filter((q) => !lastAttemptAt.has(q.id)),
      rng
    ),
  };

  const totalUnattemptedUsable =
    Math.min(quota.商業簿記, unattemptedBySubject.商業簿記.length) +
    Math.min(quota.工業簿記, unattemptedBySubject.工業簿記.length);
  const targetMinUnattempted = Math.min(DAILY_MIN_UNATTEMPTED, totalUnattemptedUsable);
  const maxReviewsToday = Math.max(0, 5 - Math.max(targetMinUnattempted, 5 - DAILY_MAX_REVIEWS));
  // Above reduces cleanly to:
  // - >=2 unattempted usable -> max 3 reviews (reserves >=2 for unattempted)
  // - 1 unattempted usable -> max 3 reviews (still capped at 3 reviews, 1 unattempted + 1 old)
  // - 0 unattempted usable -> max 3 reviews (user rule: 復習は最大3問)

  // Phase 1: Pick unattempted items FIRST if needed to guarantee at least targetMinUnattempted
  // while preferring categories that won't starve due items. Even better:
  // Pick due items oldest-first up to maxReviewsToday while keeping enough room in rem[]
  // so targetMinUnattempted can still be fulfilled by remaining unattempted items.
  const canStillSatisfyUnattempted = (
    subjToConsume: SubjectType,
    catToConsume: string,
    alreadyUnattempted: number
  ): boolean => {
    const needUn = targetMinUnattempted - alreadyUnattempted;
    if (needUn <= 0) return true;
    const remComm = rem.商業簿記 - (subjToConsume === '商業簿記' ? 1 : 0);
    const remInd = rem.工業簿記 - (subjToConsume === '工業簿記' ? 1 : 0);
    const commCats = new Set(
      unattemptedBySubject.商業簿記
        .filter((q) => !usedIds.has(q.id) && !usedCategories.has(q.category) && q.category !== catToConsume)
        .map((q) => q.category)
    ).size;
    const indCats = new Set(
      unattemptedBySubject.工業簿記
        .filter((q) => !usedIds.has(q.id) && !usedCategories.has(q.category) && q.category !== catToConsume)
        .map((q) => q.category)
    ).size;
    return Math.min(remComm, commCats) + Math.min(remInd, indCats) >= needUn;
  };

  // Collect all due items across both subjects sorted by oldest nextReviewAt first
  const allDue = shuffleWithRng(
    [...pools.商業簿記, ...pools.工業簿記].filter((q) => dueAtMap.has(q.id)),
    rng
  ).sort((a, b) => (dueAtMap.get(a.id) ?? 0) - (dueAtMap.get(b.id) ?? 0));

  let duePickedCount = 0;
  let unattemptedPickedCount = 0;

  for (const q of allDue) {
    if (duePickedCount >= maxReviewsToday) break;
    if (rem[q.subject] <= 0) continue;
    if (usedIds.has(q.id) || usedCategories.has(q.category)) continue;
    if (!canStillSatisfyUnattempted(q.subject, q.category, unattemptedPickedCount)) continue;
    usedIds.add(q.id);
    usedCategories.add(q.category);
    picked.push({ section: q.section, id: q.id });
    rem[q.subject] -= 1;
    duePickedCount += 1;
  }

  // Phase 2: Fill remaining slots per subject in priority order:
  // (1) unattempted, (2) oldest attempted (not today), (3) attempted today
  const fillFromPool = (subject: SubjectType) => {
    const need = rem[subject];
    if (need <= 0) return;

    const unTier = unattemptedBySubject[subject];
    const oldTier = pools[subject]
      .filter((q) => !dueAtMap.has(q.id) && lastAttemptAt.has(q.id) && !answeredTodayIds.has(q.id))
      .sort((a, b) => (lastAttemptAt.get(a.id) ?? 0) - (lastAttemptAt.get(b.id) ?? 0));
    const todayTier = pools[subject]
      .filter((q) => !dueAtMap.has(q.id) && lastAttemptAt.has(q.id) && answeredTodayIds.has(q.id))
      .sort((a, b) => (lastAttemptAt.get(a.id) ?? 0) - (lastAttemptAt.get(b.id) ?? 0));
    // Overflow due items are only used if there are genuinely not enough non-due items
    // to fill the subject's quota (keeps overflow reviews deferred to future days).
    const overflowDueTier = pools[subject]
      .filter((q) => dueAtMap.has(q.id))
      .sort((a, b) => (dueAtMap.get(a.id) ?? 0) - (dueAtMap.get(b.id) ?? 0));

    const ranked = [...unTier, ...oldTier, ...todayTier, ...overflowDueTier];
    for (const q of ranked) {
      if (rem[subject] <= 0) break;
      if (usedIds.has(q.id) || usedCategories.has(q.category)) continue;
      usedIds.add(q.id);
      usedCategories.add(q.category);
      picked.push({ section: q.section, id: q.id });
      rem[subject] -= 1;
      if (!lastAttemptAt.has(q.id)) unattemptedPickedCount += 1;
    }

    // Safety fallback only if pool literally lacks distinct categories
    if (rem[subject] > 0) {
      for (const q of ranked) {
        if (rem[subject] <= 0) break;
        if (usedIds.has(q.id)) continue;
        usedIds.add(q.id);
        usedCategories.add(q.category);
        picked.push({ section: q.section, id: q.id });
        rem[subject] -= 1;
      }
    }
  };

  fillFromPool('商業簿記');
  fillFromPool('工業簿記');

  if (picked.length < 5 && DYNAMIC_JOURNAL_TEMPLATES.length > 0) {
    for (const t of DYNAMIC_JOURNAL_TEMPLATES) {
      if (picked.length >= 5) break;
      if (usedCategories.has(t.category)) continue;
      usedCategories.add(t.category);
      picked.push({ section: t.section, id: createDynamicInstanceId(t.id) });
    }
  }

  return shuffleWithRng(picked, rng).slice(0, 5);
}

/**
 * サクッと一題
 * - mode: 'auto'（おまかせ：商業と工業を交互）/ '商業簿記' / '工業簿記'
 * - 仕訳に加えて短い計算問題（空欄3つ以内のミニ問題）も混ぜる
 * - 復習期限の問題 → 未回答の問題 → 古い問題 の順で優先
 */
export function buildQuickOneQueue(
  attempts: AttemptRecord[],
  reviewQueue: ReviewItem[],
  mode: QuickSubjectMode = 'auto',
  excludeIds?: Set<string>,
  options?: DailyQueueOptions
): { section: SectionType; id: string }[] {
  const now = options?.now ?? Date.now();
  const rng = options?.rng ?? Math.random;
  const targetSubject = resolveQuickTargetSubject(attempts, mode);

  const journalPool = JOURNAL_QUESTIONS.filter((q) => q.subject === targetSubject).map((q) => ({
    section: q.section as SectionType,
    id: q.id,
    kind: 'journal' as const,
  }));
  const calcPool = getQuickShortCalcUnits(targetSubject).map((u) => ({
    section: u.section as SectionType,
    id: u.id,
    kind: 'calc' as const,
  }));

  const combinedAll = [...journalPool, ...calcPool];
  if (combinedAll.length === 0) return [];

  const filtered =
    excludeIds && excludeIds.size > 0
      ? combinedAll.filter((item) => !excludeIds.has(item.id))
      : combinedAll;
  const pool = filtered.length > 0 ? filtered : combinedAll;

  const dueAtMap = new Map<string, number>();
  for (const r of reviewQueue) {
    if (r.nextReviewAt <= now) {
      const prev = dueAtMap.get(r.questionId);
      if (prev === undefined || r.nextReviewAt < prev) {
        dueAtMap.set(r.questionId, r.nextReviewAt);
      }
    }
  }

  const lastAttemptAt = new Map<string, number>();
  for (const a of attempts) {
    const prevTs = lastAttemptAt.get(a.questionId) ?? -1;
    if (a.timestamp > prevTs) lastAttemptAt.set(a.questionId, a.timestamp);
  }

  const pickFromTier = (tier: typeof pool) => {
    if (tier.length === 0) return undefined;
    const journals = tier.filter((x) => x.kind === 'journal');
    const calcs = tier.filter((x) => x.kind === 'calc');
    if (journals.length > 0 && calcs.length > 0) {
      // Check the previous quick attempt kind to keep a crisp mix (~40% short calc)
      let prevQuickIsCalc = false;
      let latestQuickTs = -1;
      for (const a of attempts) {
        if (a.mode !== 'quick') continue;
        if (a.timestamp >= latestQuickTs) {
          latestQuickTs = a.timestamp;
          prevQuickIsCalc = Boolean(resolveTableUnit(a.questionId));
        }
      }
      const chooseCalc = prevQuickIsCalc ? rng() < 0.25 : rng() < 0.45;
      if (chooseCalc) {
        const dynTablePool = DYNAMIC_TABLE_TEMPLATES.filter((t) => t.subject === targetSubject);
        if (dynTablePool.length > 0 && rng() < 0.25) {
          const tpl = dynTablePool[Math.floor(rng() * dynTablePool.length)];
          return {
            section: tpl.section as SectionType,
            id: createDynamicTableInstanceId(tpl.id),
            kind: 'calc' as const,
          };
        }
        return calcs[Math.floor(rng() * calcs.length)];
      }
      return journals[Math.floor(rng() * journals.length)];
    }
    return tier[Math.floor(rng() * tier.length)];
  };

  const dueTier = pool.filter((item) => dueAtMap.has(item.id));
  const duePick = pickFromTier(dueTier);
  if (duePick) return [{ section: duePick.section, id: duePick.id }];

  const unattemptedTier = pool.filter((item) => !lastAttemptAt.has(item.id));
  const unattemptedPick = pickFromTier(unattemptedTier);
  if (unattemptedPick) return [{ section: unattemptedPick.section, id: unattemptedPick.id }];

  const sortedOld = [...pool].sort(
    (a, b) => (lastAttemptAt.get(a.id) ?? 0) - (lastAttemptAt.get(b.id) ?? 0)
  );
  const oldestWindow = sortedOld.slice(0, Math.max(1, Math.min(4, sortedOld.length)));
  const fallbackPick = pickFromTier(oldestWindow) ?? sortedOld[0];
  return fallbackPick ? [{ section: fallbackPick.section, id: fallbackPick.id }] : [];
}

/**
 * 後方互換ラッパー（旧インターフェース用）
 */
export function buildQuickOneJournalQueue(
  attempts: AttemptRecord[],
  reviewQueue: ReviewItem[],
  excludeIds?: Set<string>
): { section: SectionType; id: string }[] {
  return buildQuickOneQueue(attempts, reviewQueue, 'auto', excludeIds);
}

/**
 * Generate a balanced random mock exam set for q1-q5 (90min / 100pt).
 * Returns null if Stage 2/4 question banks do not yet have enough items.
 */
export function generateRandomMockExam(
  pastMockExams: MockExamRecord[] = []
): MockExamSet | null {
  const q1Need = EXAM_SECTIONS.q1.journalCount ?? 5;
  const q4jNeed = EXAM_SECTIONS.q4.journalCount ?? 3;
  const commJournals = JOURNAL_QUESTIONS.filter((q) => q.section === 'q1');
  const indJournals = JOURNAL_QUESTIONS.filter((q) => q.section === 'q4');

  if (
    commJournals.length < q1Need ||
    indJournals.length < q4jNeed ||
    Q2_FULL_SETS.length === 0 ||
    Q3_FULL_SETS.length === 0 ||
    Q4_FULL_SETS.length === 0 ||
    Q5_FULL_SETS.length === 0
  ) {
    return null;
  }

  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const countMap = new Map<string, number>();
  for (const r of pastMockExams) {
    for (const id of r.q1Ids) countMap.set(id, (countMap.get(id) ?? 0) + 1);
    for (const id of r.q4JournalIds ?? []) countMap.set(id, (countMap.get(id) ?? 0) + 1);
    countMap.set(r.q2Id, (countMap.get(r.q2Id) ?? 0) + 1);
    countMap.set(r.q3Id, (countMap.get(r.q3Id) ?? 0) + 1);
    countMap.set(r.q4TableId, (countMap.get(r.q4TableId) ?? 0) + 1);
    countMap.set(r.q5Id, (countMap.get(r.q5Id) ?? 0) + 1);
  }

  const pickLeastUsed = <T extends { id: string }>(items: T[], limit: number): T[] =>
    shuffle(items)
      .sort((a, b) => (countMap.get(a.id) ?? 0) - (countMap.get(b.id) ?? 0))
      .slice(0, limit);

  const pickDistinctCategories = <T extends { id: string; category: string }>(
    items: T[],
    limit: number
  ): T[] => {
    const sorted = shuffle(items).sort(
      (a, b) => (countMap.get(a.id) ?? 0) - (countMap.get(b.id) ?? 0)
    );
    const chosen: T[] = [];
    const usedCats = new Set<string>();
    for (const item of sorted) {
      if (chosen.length >= limit) break;
      if (usedCats.has(item.category)) continue;
      usedCats.add(item.category);
      chosen.push(item);
    }
    if (chosen.length < limit) {
      const chosenIds = new Set(chosen.map((c) => c.id));
      for (const item of sorted) {
        if (chosen.length >= limit) break;
        if (chosenIds.has(item.id)) continue;
        chosenIds.add(item.id);
        chosen.push(item);
      }
    }
    return chosen;
  };

  const q1Ids = pickDistinctCategories(commJournals, q1Need).map((q) => q.id);
  const q4JournalIds = pickDistinctCategories(indJournals, q4jNeed).map((q) => q.id);
  const q2Set = pickLeastUsed(Q2_FULL_SETS, 1)[0];
  const q3Set = pickLeastUsed(Q3_FULL_SETS, 1)[0];
  const q4Set = pickLeastUsed(Q4_FULL_SETS, 1)[0];
  const q5Set = pickLeastUsed(Q5_FULL_SETS, 1)[0];

  return {
    id: `mock-rand-${Date.now()}`,
    title: 'ランダム模試（日商簿記2級）',
    description: `Q1 商業仕訳（${EXAM_SECTIONS.q1.maxPoints}点）・Q2 ${q2Set.title}（${EXAM_SECTIONS.q2.maxPoints}点）・Q3 ${q3Set.title}（${EXAM_SECTIONS.q3.maxPoints}点）・Q4 工業（${EXAM_SECTIONS.q4.maxPoints}点）・Q5 ${q5Set.title}（${EXAM_SECTIONS.q5.maxPoints}点）`,
    difficultyLabel: 'ランダム',
    q1Ids,
    q2Id: q2Set.id,
    q3Id: q3Set.id,
    q4JournalIds,
    q4TableId: q4Set.id,
    q5Id: q5Set.id,
  };
}

export interface TableBlankWeaknessStat {
  topic: string;
  total: number;
  correct: number;
  wrong: number;
  rate: number;
  practiceQueue: { section: 'q2' | 'q3' | 'q4' | 'q5'; id: string }[];
}

export function classifyTableBlankTopic(
  unit: Pick<TableUnit, 'section' | 'subject' | 'category' | 'topic' | 'title'>
): string {
  return unit.category || unit.topic;
}

export function computeTableBlankWeaknessStats(
  attempts: AttemptRecord[],
  mockExams: MockExamRecord[]
): { stats: TableBlankWeaknessStat[]; totalBlanks: number; totalWrong: number } {
  const seenKeys = new Set<string>();
  const agg = new Map<
    string,
    {
      total: number;
      correct: number;
      wrong: number;
      wrongUnits: Map<
        string,
        { section: 'q2' | 'q3' | 'q4' | 'q5'; id: string; count: number }
      >;
    }
  >();

  const recordUnit = (
    unitId: string,
    section: 'q2' | 'q3' | 'q4' | 'q5',
    wrongBlankIds: string[],
    dedupeKey: string
  ) => {
    if (!unitId || seenKeys.has(dedupeKey)) return;
    const unit = resolveTableUnit(unitId);
    if (!unit) return;
    seenKeys.add(dedupeKey);
    const wrongSet = new Set(wrongBlankIds);
    const topic = classifyTableBlankTopic(unit);
    let entry = agg.get(topic);
    if (!entry) {
      entry = { total: 0, correct: 0, wrong: 0, wrongUnits: new Map() };
      agg.set(topic, entry);
    }
    for (const blank of unit.blanks) {
      entry.total += 1;
      if (wrongSet.has(blank.id)) {
        entry.wrong += 1;
        const unitKey = `${section}:${unit.id}`;
        const prevUnit = entry.wrongUnits.get(unitKey);
        entry.wrongUnits.set(unitKey, {
          section,
          id: unit.id,
          count: (prevUnit?.count ?? 0) + 1,
        });
      } else {
        entry.correct += 1;
      }
    }
  };

  for (const ex of mockExams) {
    if (Array.isArray(ex.q2WrongBlankIds)) {
      recordUnit(ex.q2Id, 'q2', ex.q2WrongBlankIds, `${ex.completedAt}:q2:${ex.q2Id}`);
    }
    if (Array.isArray(ex.q3WrongBlankIds)) {
      recordUnit(ex.q3Id, 'q3', ex.q3WrongBlankIds, `${ex.completedAt}:q3:${ex.q3Id}`);
    }
    if (Array.isArray(ex.q4WrongBlankIds)) {
      recordUnit(ex.q4TableId, 'q4', ex.q4WrongBlankIds, `${ex.completedAt}:q4:${ex.q4TableId}`);
    }
    if (Array.isArray(ex.q5WrongBlankIds)) {
      recordUnit(ex.q5Id, 'q5', ex.q5WrongBlankIds, `${ex.completedAt}:q5:${ex.q5Id}`);
    }
  }

  for (const a of attempts) {
    if (a.section === 'q1' || !Array.isArray(a.wrongBlankIds)) continue;
    recordUnit(a.questionId, a.section, a.wrongBlankIds, `${a.timestamp}:${a.section}:${a.questionId}`);
  }

  let totalBlanks = 0;
  let totalWrong = 0;
  const stats: TableBlankWeaknessStat[] = [];

  for (const [topic, s] of agg.entries()) {
    totalBlanks += s.total;
    totalWrong += s.wrong;
    const practiceQueue = Array.from(s.wrongUnits.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)
      .map(({ section, id }) => ({ section, id }));
    stats.push({
      topic,
      total: s.total,
      correct: s.correct,
      wrong: s.wrong,
      rate: s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0,
      practiceQueue,
    });
  }

  stats.sort((a, b) => a.rate - b.rate || b.wrong - a.wrong || b.total - a.total);
  return { stats, totalBlanks, totalWrong };
}
