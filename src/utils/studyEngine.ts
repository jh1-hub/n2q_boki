import { EXAM_SECTIONS } from '../config/examConfig';
import {
  createDynamicInstanceId,
  DYNAMIC_JOURNAL_TEMPLATES,
} from '../data/dynamicJournalTemplates';
import { JOURNAL_QUESTIONS } from '../data/journalQuestions';
import {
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
  ReviewItem,
  TableUnit,
} from '../types';
import {
  computeWeakestQ1Topic,
  getLocalDateKey,
  getRecommendedDifficultyWeights,
} from './studyStats';

export * from './studyStats';

function weightedPick<T extends { id: string; difficulty: Difficulty }>(
  pool: T[],
  count: number,
  weights: Record<Difficulty, number>,
  priorityIds: Set<string>
): T[] {
  const picked: T[] = [];
  const used = new Set<string>();

  const prioritized = pool.filter((item) => priorityIds.has(item.id));
  for (const item of prioritized.slice(0, Math.max(1, Math.floor(count / 2)))) {
    picked.push(item);
    used.add(item.id);
  }

  while (picked.length < count) {
    const remaining = pool.filter((item) => !used.has(item.id));
    if (remaining.length === 0) break;

    const r = Math.random();
    let target: Difficulty = 'standard';
    if (r < weights.basic) target = 'basic';
    else if (r < weights.basic + weights.standard) target = 'standard';
    else target = 'advanced';

    const byDiff = remaining.filter((item) => item.difficulty === target);
    const candidates = byDiff.length > 0 ? byDiff : remaining;
    const choice = candidates[Math.floor(Math.random() * candidates.length)];
    picked.push(choice);
    used.add(choice.id);
  }

  return picked;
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

/**
 * 今日の仕訳5題（段階1では3級専用の絞り込みを撤去。段階3で商業/工業の交互配分を実装）
 */
export function buildDailyFiveJournalQueue(
  attempts: AttemptRecord[],
  reviewQueue: ReviewItem[],
  excludeIds?: Set<string>
): { section: 'q1' | 'q4'; id: string }[] {
  if (JOURNAL_QUESTIONS.length === 0 && DYNAMIC_JOURNAL_TEMPLATES.length === 0) {
    return [];
  }

  const now = Date.now();
  const todayKey = getLocalDateKey(now);
  const dueIds = new Set(
    reviewQueue
      .filter((r) => (r.section === 'q1' || r.section === 'q4') && r.nextReviewAt <= now)
      .map((r) => r.questionId)
  );
  const answeredTodayIds = new Set(
    attempts
      .filter(
        (a) =>
          (a.section === 'q1' || a.section === 'q4') &&
          getLocalDateKey(a.timestamp) === todayKey
      )
      .map((a) => a.questionId)
  );
  const lastAttemptAt = new Map<string, number>();
  for (const a of attempts) {
    if (a.section !== 'q1' && a.section !== 'q4') continue;
    const prevTs = lastAttemptAt.get(a.questionId) ?? -1;
    if (a.timestamp > prevTs) lastAttemptAt.set(a.questionId, a.timestamp);
  }

  const withoutExcluded =
    excludeIds && excludeIds.size > 0
      ? JOURNAL_QUESTIONS.filter((q) => !excludeIds.has(q.id))
      : JOURNAL_QUESTIONS;
  const basePool = withoutExcluded.length >= 5 ? withoutExcluded : JOURNAL_QUESTIONS;
  const freshPool = basePool.filter(
    (q) => !answeredTodayIds.has(q.id) || dueIds.has(q.id)
  );
  const pool = freshPool.length >= 5 ? freshPool : basePool;

  const weights = getRecommendedDifficultyWeights(attempts, 'q1');
  const dynamicPicked = DYNAMIC_JOURNAL_TEMPLATES.slice(0, Math.min(2, DYNAMIC_JOURNAL_TEMPLATES.length)).map(
    (t) => ({
      section: t.section,
      id: createDynamicInstanceId(t.id),
    })
  );

  const staticCount = Math.max(0, 5 - dynamicPicked.length);
  const pickedStatic = weightedPick(pool, staticCount, weights, dueIds);

  const combined: { section: 'q1' | 'q4'; id: string }[] = [
    ...pickedStatic.map((q) => ({ section: q.section, id: q.id })),
    ...dynamicPicked,
  ];
  for (let i = combined.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [combined[i], combined[j]] = [combined[j], combined[i]];
  }
  return combined.slice(0, 5);
}

/**
 * サクッと一題（段階3で「おまかせ／商業／工業」切替・計算問題混在を実装）
 */
export function buildQuickOneJournalQueue(
  attempts: AttemptRecord[],
  reviewQueue: ReviewItem[],
  excludeIds?: Set<string>
): { section: 'q1' | 'q4'; id: string }[] {
  return buildDailyFiveJournalQueue(attempts, reviewQueue, excludeIds).slice(0, 1);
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

  const q1Ids = pickLeastUsed(commJournals, q1Need).map((q) => q.id);
  const q4JournalIds = pickLeastUsed(indJournals, q4jNeed).map((q) => q.id);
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
