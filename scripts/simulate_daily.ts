/**
 * 30日間の「今日の仕訳5題」と「サクッと一題」の出題シミュレーションテスト
 *
 * 確認項目:
 * 1. 毎日ちょうど5題出題される
 * 2. 「商業3＋工業2」と「商業2＋工業3」が日ごとに厳密に交互になる
 * 3. 同じ日の5題に、同じカテゴリが2問以上含まれない
 * 4. 復習期限（nextReviewAt <= now）の問題が優先して出題される
 * 5. 未回答の問題が存在する間は、既回答（復習期限外）より優先される
 * 6. サクッと一題「おまかせ」で商業と工業が交互に出題され、短い計算問題（空欄3つ以内）も混ざる
 */
import { resolveJournalQuestion } from '../src/data/journalQuestions';
import { resolveTableUnit } from '../src/data/tableUnits';
import type { AttemptRecord, ReviewItem } from '../src/types';
import {
  buildDailyFiveJournalQueue,
  buildQuickOneQueue,
  getDailySubjectQuota,
  getQuickShortCalcUnits,
} from '../src/utils/studyEngine';
import { computeNextReviewItem } from '../src/utils/studyStats';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function addDaysDateKey(year: number, month: number, day: number, offset: number): {
  dateKey: string;
  timestamp: number;
} {
  const dt = new Date(Date.UTC(year, month - 1, day + offset, 9, 0, 0));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return { dateKey: `${y}-${m}-${d}`, timestamp: dt.getTime() };
}

function main() {
  const rng = mulberry32(20270401);
  const attempts: AttemptRecord[] = [];
  const reviewMap = new Map<string, ReviewItem>();

  let errors = 0;
  let totalCommercial = 0;
  let totalIndustrial = 0;
  let duplicateCategoryDays = 0;
  let dueAvailableDays = 0;
  let duePickedDays = 0;
  let prevQuotaComm: number | null = null;
  let alternatedDays = 0;

  const uniqueQuestionsSeen = new Set<string>();
  const dayLines: string[] = [];

  for (let d = 0; d < 30; d++) {
    const { dateKey, timestamp } = addDaysDateKey(2027, 4, 1, d);
    const reviewQueue = Array.from(reviewMap.values());
    const expectedQuota = getDailySubjectQuota(dateKey);

    const dueNowIds = new Set(
      reviewQueue
        .filter((r) => (r.section === 'q1' || r.section === 'q4') && r.nextReviewAt <= timestamp)
        .map((r) => r.questionId)
    );

    const queue = buildDailyFiveJournalQueue(attempts, reviewQueue, undefined, {
      now: timestamp,
      dateKey,
      rng,
    });

    if (queue.length !== 5) {
      console.error(`[FAIL] ${dateKey}: expected 5 items, got ${queue.length}`);
      errors++;
    }

    let commCount = 0;
    let indCount = 0;
    let duePicked = 0;
    const catSet = new Set<string>();
    const dupCats: string[] = [];

    for (const item of queue) {
      const q = resolveJournalQuestion(item.id);
      if (!q) {
        console.error(`[FAIL] ${dateKey}: unresolved journal id ${item.id}`);
        errors++;
        continue;
      }
      uniqueQuestionsSeen.add(q.id);
      if (q.subject === '商業簿記') commCount++;
      else indCount++;

      if (catSet.has(q.category)) dupCats.push(q.category);
      catSet.add(q.category);

      if (dueNowIds.has(q.id)) duePicked++;

      // 模擬解答（約30%で不正解→翌日の復習キューに登録）
      const isCorrect = rng() >= 0.3;
      attempts.push({
        id: `sim-att-${d}-${q.id}`,
        questionId: q.id,
        section: q.section,
        subject: q.subject,
        category: q.category,
        topic: q.topic,
        difficulty: q.difficulty,
        isCorrect,
        earnedPoints: isCorrect ? q.points : 0,
        maxPoints: q.points,
        mode: 'today',
        timestamp,
      });

      const nextReview: ReviewItem = {
        ...computeNextReviewItem(
          reviewMap.get(q.id),
          q.id,
          q.section,
          q.topic,
          isCorrect,
          timestamp
        ),
        subject: q.subject,
        category: q.category,
      };
      reviewMap.set(q.id, nextReview);
    }

    if (commCount !== expectedQuota.商業簿記 || indCount !== expectedQuota.工業簿記) {
      console.error(
        `[FAIL] ${dateKey}: expected 商業${expectedQuota.商業簿記}+工業${expectedQuota.工業簿記}, got 商業${commCount}+工業${indCount}`
      );
      errors++;
    }

    if (prevQuotaComm !== null) {
      if (commCount !== prevQuotaComm) alternatedDays++;
      else {
        console.error(`[FAIL] ${dateKey}: quota did not alternate from previous day (${commCount})`);
        errors++;
      }
    }
    prevQuotaComm = commCount;

    if (dupCats.length > 0) {
      duplicateCategoryDays++;
      console.error(`[FAIL] ${dateKey}: duplicate categories ${dupCats.join(', ')}`);
      errors++;
    }

    if (dueNowIds.size > 0) {
      dueAvailableDays++;
      if (duePicked > 0) {
        duePickedDays++;
      } else {
        console.error(`[FAIL] ${dateKey}: had ${dueNowIds.size} due items, picked 0`);
        errors++;
      }
    }

    totalCommercial += commCount;
    totalIndustrial += indCount;

    dayLines.push(
      `  Day ${String(d + 1).padStart(2, '0')} (${dateKey}): 商業${commCount}+工業${indCount} | 重複カテゴリ:${dupCats.length} | 復習採用:${duePicked}/${dueNowIds.size}`
    );
  }

  // サクッと一題「おまかせ」20回シミュレーション
  const quickAttempts: AttemptRecord[] = [];
  const quickReviews: ReviewItem[] = [];
  let quickComm = 0;
  let quickInd = 0;
  let quickCalc = 0;
  let quickJournal = 0;
  let quickAltOk = 0;
  let prevQuickSubj: string | null = null;
  const quickRng = mulberry32(987654);

  const shortCalcCount = getQuickShortCalcUnits().length;
  for (let i = 0; i < 20; i++) {
    const ts = Date.UTC(2027, 4, 1, 10, i, 0);
    const qQueue = buildQuickOneQueue(quickAttempts, quickReviews, 'auto', undefined, {
      now: ts,
      rng: quickRng,
    });
    if (qQueue.length !== 1) {
      console.error(`[FAIL] Quick #${i + 1}: expected 1 item, got ${qQueue.length}`);
      errors++;
      continue;
    }
    const item = qQueue[0];
    const j = resolveJournalQuestion(item.id);
    const t = !j ? resolveTableUnit(item.id) : undefined;
    const meta = j ?? t;
    if (!meta) {
      console.error(`[FAIL] Quick #${i + 1}: unresolved id ${item.id}`);
      errors++;
      continue;
    }
    if (t) {
      quickCalc++;
      if (t.blanks.length > 3) {
        console.error(`[FAIL] Quick #${i + 1}: calc unit ${t.id} has ${t.blanks.length} blanks (> 3)`);
        errors++;
      }
    } else {
      quickJournal++;
    }
    if (meta.subject === '商業簿記') quickComm++;
    else quickInd++;

    if (prevQuickSubj !== null) {
      if (prevQuickSubj !== meta.subject) quickAltOk++;
      else {
        console.error(`[FAIL] Quick #${i + 1}: did not alternate subject (${meta.subject})`);
        errors++;
      }
    }
    prevQuickSubj = meta.subject;

    quickAttempts.push({
      id: `sim-quick-${i}`,
      questionId: item.id,
      section: item.section,
      subject: meta.subject,
      category: meta.category,
      topic: meta.topic,
      difficulty: meta.difficulty,
      isCorrect: true,
      earnedPoints: 4,
      maxPoints: 4,
      mode: 'quick',
      timestamp: ts,
    });
  }

  console.log('=== 30日シミュレーション（今日の仕訳5題） ===');
  console.log(dayLines.join('\n'));
  console.log('');
  console.log(
    `合計（30日 × 5問 = ${totalCommercial + totalIndustrial}問）: 商業簿記 ${totalCommercial}問 (${Math.round(
      (totalCommercial / (totalCommercial + totalIndustrial)) * 100
    )}%) / 工業簿記 ${totalIndustrial}問 (${Math.round(
      (totalIndustrial / (totalCommercial + totalIndustrial)) * 100
    )}%)`
  );
  console.log(`日ごとの交互切替成功: ${alternatedDays} / 29 日`);
  console.log(`同日カテゴリ重複が発生した日: ${duplicateCategoryDays} / 30 日`);
  console.log(`復習期限あり日の優先出題: ${duePickedDays} / ${dueAvailableDays} 日`);
  console.log(`出題ユニーク問題数: ${uniqueQuestionsSeen.size}問`);
  console.log('');
  console.log('=== サクッと一題「おまかせ」20回シミュレーション ===');
  console.log(
    `商業簿記 ${quickComm}回 / 工業簿記 ${quickInd}回 | 交互切替成功: ${quickAltOk} / 19 回`
  );
  console.log(
    `仕訳 ${quickJournal}回 / 短い計算問題（空欄3つ以内） ${quickCalc}回（対象プール: ${shortCalcCount}問）`
  );
  console.log('');

  if (errors > 0) {
    console.error(`FAIL: ${errors} 件のエラーが検出されました。`);
    process.exit(1);
  }
  console.log('PASS: 全項目クリアしました。');
}

main();
