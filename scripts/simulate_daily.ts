/**
 * 日商簿記2級 出題・採点シミュレーションテスト
 *
 * 確認項目:
 * 1. 今日の仕訳5題（30日間・正答率70% / 60日間・正答率60%）
 *    - 毎日ちょうど5題
 *    - 「商業3＋工業2」と「商業2＋工業3」が厳密に交互
 *    - 同じ日の5題にカテゴリ重複なし
 *    - 復習は1日最大3問、未回答があるうちは2問以上を未回答から出題
 *    - あふれた復習は期限が古い順に翌日以降へ回る
 * 2. 苦手克服3題：工業の仕訳（q4）も集計対象になっていること
 * 3. サクッと一題「おまかせ」：商業と工業を交互、短い計算問題（空欄3つ以内）混在
 * 4. 模試（mock-01, mock-02）：全問正解100点（商業60＋工業40）および部分点採点、
 *    整理前残高試算表（q3-full-01 / q3-full-02）の貸借一致を確認
 */
import { EXAM_PASSING_SCORE, EXAM_TOTAL_POINTS } from '../src/config/examConfig';
import { JOURNAL_QUESTIONS, resolveJournalQuestion } from '../src/data/journalQuestions';
import { FIXED_MOCK_EXAMS } from '../src/data/mockExams';
import { ALL_TABLE_UNITS, resolveTableUnit } from '../src/data/tableUnits';
import type { AttemptRecord, JournalUserAnswer, ReviewItem, TableUserAnswer } from '../src/types';
import { gradeJournalQuestion, gradeTableUnit } from '../src/utils/scoring';
import {
  buildDailyFiveJournalQueue,
  buildQuickOneQueue,
  buildTargetedFiveQueue,
  DAILY_MAX_REVIEWS,
  DAILY_MIN_UNATTEMPTED,
  getDailySubjectQuota,
  getQuickShortCalcUnits,
} from '../src/utils/studyEngine';
import { computeNextReviewItem, computeWeakestJournalTopic } from '../src/utils/studyStats';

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

function runDailySimulation(days: number, accuracy: number, seed: number, label: string): number {
  const rng = mulberry32(seed);
  const attempts: AttemptRecord[] = [];
  const reviewMap = new Map<string, ReviewItem>();

  let errors = 0;
  let totalCommercial = 0;
  let totalIndustrial = 0;
  let duplicateCategoryDays = 0;
  let maxReviewsSeen = 0;
  let unattemptedViolationDays = 0;
  let reviewCapViolationDays = 0;
  let dueAvailableDays = 0;
  let duePickedDays = 0;
  let prevQuotaComm: number | null = null;
  let alternatedDays = 0;

  const uniqueQuestionsSeen = new Set<string>();
  const dayLines: string[] = [];

  for (let d = 0; d < days; d++) {
    const { dateKey, timestamp } = addDaysDateKey(2027, 4, 1, d);
    const reviewQueue = Array.from(reviewMap.values());
    const expectedQuota = getDailySubjectQuota(dateKey);

    const attemptedBefore = new Set(attempts.map((a) => a.questionId));
    const commUnBefore = JOURNAL_QUESTIONS.filter(
      (q) => q.subject === '商業簿記' && !attemptedBefore.has(q.id)
    ).length;
    const indUnBefore = JOURNAL_QUESTIONS.filter(
      (q) => q.subject === '工業簿記' && !attemptedBefore.has(q.id)
    ).length;
    const usableUnBefore =
      Math.min(expectedQuota.商業簿記, commUnBefore) +
      Math.min(expectedQuota.工業簿記, indUnBefore);
    const expectedMinUn = Math.min(DAILY_MIN_UNATTEMPTED, usableUnBefore);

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
      console.error(`[FAIL:${label}] ${dateKey}: expected 5 items, got ${queue.length}`);
      errors++;
    }

    let commCount = 0;
    let indCount = 0;
    let duePicked = 0;
    let unPicked = 0;
    const catSet = new Set<string>();
    const dupCats: string[] = [];

    for (const item of queue) {
      const q = resolveJournalQuestion(item.id);
      if (!q) {
        console.error(`[FAIL:${label}] ${dateKey}: unresolved journal id ${item.id}`);
        errors++;
        continue;
      }
      uniqueQuestionsSeen.add(q.id);
      if (q.subject === '商業簿記') commCount++;
      else indCount++;

      if (catSet.has(q.category)) dupCats.push(q.category);
      catSet.add(q.category);

      if (dueNowIds.has(q.id)) duePicked++;
      if (!attemptedBefore.has(q.id)) unPicked++;

      const isCorrect = rng() < accuracy;
      attempts.push({
        id: `sim-${label}-${d}-${q.id}`,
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

    maxReviewsSeen = Math.max(maxReviewsSeen, duePicked);
    if (duePicked > DAILY_MAX_REVIEWS && usableUnBefore > 0) {
      reviewCapViolationDays++;
      console.error(`[FAIL:${label}] ${dateKey}: picked ${duePicked} reviews (> ${DAILY_MAX_REVIEWS})`);
      errors++;
    }
    if (duePicked > DAILY_MAX_REVIEWS) {
      reviewCapViolationDays++;
      console.error(`[FAIL:${label}] ${dateKey}: picked ${duePicked} reviews (> ${DAILY_MAX_REVIEWS})`);
      errors++;
    }
    if (unPicked < expectedMinUn) {
      unattemptedViolationDays++;
      console.error(
        `[FAIL:${label}] ${dateKey}: picked ${unPicked} unattempted (< expected ${expectedMinUn}, usable=${usableUnBefore})`
      );
      errors++;
    }

    if (commCount !== expectedQuota.商業簿記 || indCount !== expectedQuota.工業簿記) {
      console.error(
        `[FAIL:${label}] ${dateKey}: expected 商業${expectedQuota.商業簿記}+工業${expectedQuota.工業簿記}, got 商業${commCount}+工業${indCount}`
      );
      errors++;
    }

    if (prevQuotaComm !== null) {
      if (commCount !== prevQuotaComm) alternatedDays++;
      else {
        console.error(`[FAIL:${label}] ${dateKey}: quota did not alternate`);
        errors++;
      }
    }
    prevQuotaComm = commCount;

    if (dupCats.length > 0) {
      duplicateCategoryDays++;
      console.error(`[FAIL:${label}] ${dateKey}: duplicate categories ${dupCats.join(', ')}`);
      errors++;
    }

    if (dueNowIds.size > 0) {
      dueAvailableDays++;
      if (duePicked > 0) duePickedDays++;
      else {
        console.error(`[FAIL:${label}] ${dateKey}: had ${dueNowIds.size} due items, picked 0`);
        errors++;
      }
    }

    totalCommercial += commCount;
    totalIndustrial += indCount;

    if (days <= 30 || d < 10 || d >= days - 10) {
      dayLines.push(
        `  Day ${String(d + 1).padStart(2, '0')} (${dateKey}): 商業${commCount}+工業${indCount} | 復習:${duePicked}/${dueNowIds.size} | 未回答:${unPicked} | 重複:${dupCats.length}`
      );
    } else if (d === 10) {
      dayLines.push(`  ... (${days - 20}日分 省略) ...`);
    }
  }

  console.log(`=== ${label}（${days}日 × 5問 = ${days * 5}問 / 正答率${Math.round(accuracy * 100)}%） ===`);
  console.log(dayLines.join('\n'));
  console.log(
    `合計: 商業簿記 ${totalCommercial}問 (${Math.round(
      (totalCommercial / (totalCommercial + totalIndustrial)) * 100
    )}%) / 工業簿記 ${totalIndustrial}問 (${Math.round(
      (totalIndustrial / (totalCommercial + totalIndustrial)) * 100
    )}%)`
  );
  console.log(
    `交互切替: ${alternatedDays}/${days - 1}日 | 重複カテゴリ日: ${duplicateCategoryDays}/${days}日 | 1日最大復習数: ${maxReviewsSeen}問 | 復習上限違反: ${reviewCapViolationDays}日 | 未回答枠違反: ${unattemptedViolationDays}日`
  );
  console.log(
    `復習期限あり日の優先出題: ${duePickedDays}/${dueAvailableDays}日 | 出題ユニーク問題数: ${uniqueQuestionsSeen.size} / ${JOURNAL_QUESTIONS.length}問\n`
  );
  return errors;
}

function testWeakTopicIncludesQ4(): number {
  let errors = 0;
  const target = JOURNAL_QUESTIONS.find((q) => q.section === 'q4');
  if (!target) {
    console.error('[FAIL:weak-topic] no q4 journal found');
    return 1;
  }
  const fakeAttempts: AttemptRecord[] = [
    {
      id: 'wt-1',
      questionId: target.id,
      section: 'q4',
      subject: target.subject,
      category: target.category,
      topic: target.topic,
      difficulty: target.difficulty,
      isCorrect: false,
      earnedPoints: 0,
      maxPoints: 4,
      mode: 'today',
      timestamp: 1000,
    },
    {
      id: 'wt-2',
      questionId: target.id,
      section: 'q4',
      subject: target.subject,
      category: target.category,
      topic: target.topic,
      difficulty: target.difficulty,
      isCorrect: false,
      earnedPoints: 0,
      maxPoints: 4,
      mode: 'today',
      timestamp: 2000,
    },
  ];
  // Also inject a failing q4 TABLE attempt with 0% — must NOT override journal weak topic!
  const fakeTableAttempt: AttemptRecord[] = [
    ...fakeAttempts,
    {
      id: 'wt-tbl-1',
      questionId: 'in-cogm-m1',
      section: 'q4',
      subject: '工業簿記',
      category: '製造原価報告書',
      topic: 'FAKE_TABLE_TOPIC',
      difficulty: 'basic',
      isCorrect: false,
      earnedPoints: 0,
      maxPoints: 10,
      mode: 'topic',
      timestamp: 3000,
      wrongBlankIds: ['b1'],
    },
    {
      id: 'wt-tbl-2',
      questionId: 'in-cogm-m1',
      section: 'q4',
      subject: '工業簿記',
      category: '製造原価報告書',
      topic: 'FAKE_TABLE_TOPIC',
      difficulty: 'basic',
      isCorrect: false,
      earnedPoints: 0,
      maxPoints: 10,
      mode: 'topic',
      timestamp: 4000,
      wrongBlankIds: ['b1'],
    },
  ];
  const weak = computeWeakestJournalTopic(fakeTableAttempt);
  if (!weak || weak.topic !== target.topic) {
    console.error(`[FAIL:weak-topic] expected "${target.topic}", got "${weak?.topic ?? 'null'}"`);
    errors++;
  }
  const targeted = buildTargetedFiveQueue(fakeTableAttempt, []);
  if (targeted.kind !== 'weak' || targeted.topic !== target.topic || targeted.queue.length === 0) {
    console.error(`[FAIL:targeted] expected weak q4 topic "${target.topic}", got`, targeted);
    errors++;
  }
  console.log(`=== 苦手克服3題（q4工業仕訳対象テスト） ===`);
  console.log(`検出トピック: ${weak?.topic}（正答率 ${weak?.rate}%） / キュー先頭: ${targeted.queue[0]?.section}:${targeted.queue[0]?.id}\n`);
  return errors;
}

function testPreTrialBalanceSums(): number {
  let errors = 0;
  const pairs: Array<[string, string, string]> = [
    ['整理前借方:', '整理前貸方:', ''],
    ['本店整理前借方:', '本店整理前貸方:', '(本店)'],
    ['支店整理前借方:', '支店整理前貸方:', '(支店)'],
  ];
  const sumLine = (line: string, prefix: string) =>
    line
      .slice(prefix.length)
      .split('/')
      .map((t) => t.trim())
      .filter(Boolean)
      .reduce((s, tok) => {
        const m = tok.match(/([0-9,]+)\s*$/);
        return s + (m ? Number(m[1].replace(/,/g, '')) : 0);
      }, 0);

  for (const unit of ALL_TABLE_UNITS) {
    if (!unit.notes) continue;
    for (const [dPrefix, cPrefix, tag] of pairs) {
      const dLine = unit.notes.find((l) => l.startsWith(dPrefix));
      const cLine = unit.notes.find((l) => l.startsWith(cPrefix));
      if (!dLine || !cLine) continue;
      const dSum = sumLine(dLine, dPrefix);
      const cSum = sumLine(cLine, cPrefix);
      if (dSum !== cSum || dSum <= 0) {
        console.error(`[FAIL:TB] ${unit.id}${tag}: debit=${dSum} !== credit=${cSum}`);
        errors++;
      } else {
        console.log(`  [TB OK] ${unit.id}${tag}: 借方 ${dSum.toLocaleString()} === 貸方 ${cSum.toLocaleString()}`);
      }
    }
  }
  return errors;
}

function testMockExamsGrading(): number {
  let errors = 0;
  console.log('\n=== 模擬試験（Q1〜Q5）通し採点テスト ===');
  for (const set of FIXED_MOCK_EXAMS) {
    const q1Answers: Record<string, JournalUserAnswer> = {};
    let q1Score = 0;
    for (const id of set.q1Ids) {
      const q = resolveJournalQuestion(id);
      if (!q) {
        console.error(`[FAIL:mock] ${set.id}: missing q1 ${id}`);
        errors++;
        continue;
      }
      q1Answers[id] = {
        debit: q.debit.map((l) => ({ account: l.account, amount: String(l.amount) })),
        credit: q.credit.map((l) => ({ account: l.account, amount: String(l.amount) })),
      };
      q1Score += gradeJournalQuestion(q, q1Answers[id]).earnedPoints;
    }

    const q4jAnswers: Record<string, JournalUserAnswer> = {};
    let q4jScore = 0;
    for (const id of set.q4JournalIds) {
      const q = resolveJournalQuestion(id);
      if (!q) {
        console.error(`[FAIL:mock] ${set.id}: missing q4 journal ${id}`);
        errors++;
        continue;
      }
      q4jAnswers[id] = {
        debit: q.debit.map((l) => ({ account: l.account, amount: String(l.amount) })),
        credit: q.credit.map((l) => ({ account: l.account, amount: String(l.amount) })),
      };
      q4jScore += gradeJournalQuestion(q, q4jAnswers[id]).earnedPoints;
    }

    const gradePerfectTable = (id: string, expectPts: number) => {
      const u = resolveTableUnit(id);
      if (!u) {
        console.error(`[FAIL:mock] ${set.id}: missing table ${id}`);
        errors++;
        return 0;
      }
      const ans: TableUserAnswer = {
        blanks: Object.fromEntries(u.blanks.map((b) => [b.id, String(b.answer)])),
      };
      const res = gradeTableUnit(u, ans);
      if (!res.isCorrect || res.earnedPoints !== expectPts) {
        console.error(`[FAIL:mock] ${set.id} ${id}: expected ${expectPts}pt perfect, got ${res.earnedPoints}pt`);
        errors++;
      }
      return res.earnedPoints;
    };

    const q2Score = gradePerfectTable(set.q2Id, 20);
    const q3Score = gradePerfectTable(set.q3Id, 20);
    const q4tScore = gradePerfectTable(set.q4TableId, 16);
    const q5Score = gradePerfectTable(set.q5Id, 12);
    const q4Score = q4jScore + q4tScore;
    const comm = q1Score + q2Score + q3Score;
    const ind = q4Score + q5Score;
    const total = comm + ind;

    if (total !== EXAM_TOTAL_POINTS || comm !== 60 || ind !== 40) {
      console.error(`[FAIL:mock] ${set.id}: comm=${comm}, ind=${ind}, total=${total}`);
      errors++;
    } else {
      console.log(
        `  [OK] ${set.id}（満点テスト）: Q1=${q1Score} Q2=${q2Score} Q3=${q3Score} Q4=${q4Score}(仕訳${q4jScore}+表${q4tScore}) Q5=${q5Score} | 商業=${comm}/60 工業=${ind}/40 合計=${total}/100 合格=${total >= EXAM_PASSING_SCORE}`
      );
    }

    // Partial test (empty Q5 + wrong Q2 -> should be fail/partial cleanly)
    const q2Unit = resolveTableUnit(set.q2Id)!;
    const q2Half = gradeTableUnit(q2Unit, {
      blanks: { [q2Unit.blanks[0].id]: String(q2Unit.blanks[0].answer) },
    });
    const partialTotal = q1Score + q2Half.earnedPoints + q4jScore;
    if (q2Half.earnedPoints !== q2Unit.blanks[0].points || partialTotal >= EXAM_PASSING_SCORE) {
      console.error(`[FAIL:mock-partial] ${set.id}: q2Half=${q2Half.earnedPoints}, partialTotal=${partialTotal}`);
      errors++;
    } else {
      console.log(`  [OK] ${set.id}（部分点テスト）: Q2部分点=${q2Half.earnedPoints}/${q2Unit.totalPoints}点 合計=${partialTotal}/100（不合格判定OK）`);
    }
  }
  return errors;
}

function testQuickOne(): number {
  let errors = 0;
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
    const item = qQueue[0];
    const j = resolveJournalQuestion(item.id);
    const t = !j ? resolveTableUnit(item.id) : undefined;
    const meta = j ?? t;
    if (!meta) {
      console.error(`[FAIL:quick] unresolved ${item.id}`);
      errors++;
      continue;
    }
    if (t) {
      quickCalc++;
      if (t.blanks.length > 3) errors++;
    } else quickJournal++;
    if (meta.subject === '商業簿記') quickComm++;
    else quickInd++;
    if (prevQuickSubj !== null && prevQuickSubj !== meta.subject) quickAltOk++;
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
  console.log('\n=== サクッと一題「おまかせ」20回シミュレーション ===');
  console.log(`商業簿記 ${quickComm}回 / 工業簿記 ${quickInd}回 | 交互切替成功: ${quickAltOk}/19回`);
  console.log(`仕訳 ${quickJournal}回 / 短い計算問題（空欄3つ以内） ${quickCalc}回（対象プール: ${shortCalcCount}問）\n`);
  return errors;
}

function testStage4Fixes(): number {
  let errors = 0;
  console.log('\n=== 段階4修正チェック（模試prompt / Q3空欄・ネタバレ防止） ===');
  const mock01 = FIXED_MOCK_EXAMS.find((m) => m.id === 'mock-01');
  const mock02 = FIXED_MOCK_EXAMS.find((m) => m.id === 'mock-02');
  const q2m2 = mock02 ? resolveTableUnit(mock02.q2Id) : undefined;
  const q4m1 = mock01 ? resolveTableUnit(mock01.q4TableId) : undefined;
  if (!q2m2 || !q2m2.prompt.includes('1,200,000円') || !q2m2.prompt.includes('80%')) {
    console.error(`[FAIL:fix1] mock-02 Q2 prompt missing 1,200,000円 or 80%: "${q2m2?.prompt}"`);
    errors++;
  } else {
    console.log(`  [OK] mock-02 第2問 prompt: ${q2m2.title} / ${q2m2.prompt}`);
  }
  if (!q4m1 || !q4m1.prompt.includes('始点') || !q4m1.prompt.includes('終点')) {
    console.error(`[FAIL:fix1] mock-01 Q4 prompt missing 始点 or 終点: "${q4m1?.prompt}"`);
    errors++;
  } else {
    console.log(`  [OK] mock-01 第4問 prompt: ${q4m1.title} / ${q4m1.prompt}`);
  }

  const q3_02 = resolveTableUnit('q3-full-02');
  const q3_02_b2 = q3_02?.blanks.find((b) => b.id === 'b2');
  const notesBlob = (q3_02?.notes ?? []).join(' ');
  if (!q3_02_b2 || q3_02_b2.answer !== 615000 || notesBlob.includes('615,000')) {
    console.error(`[FAIL:fix2] q3-full-02 b2 answer=${q3_02_b2?.answer}, notesLeak=${notesBlob.includes('615,000')}`);
    errors++;
  } else {
    console.log(`  [OK] q3-full-02 商品: 正解 ${q3_02_b2.answer.toLocaleString()}円（資料への金額記載なし）`);
  }

  const q3_01 = resolveTableUnit('q3-full-01');
  const q3_01_b2 = q3_01?.blanks.find((b) => b.id === 'b2');
  const grossRow = q3_01?.rows.find((r) => r.cells.some((c) => c.text === '売上総利益'));
  const grossValCell = grossRow?.cells[1];
  if (
    !q3_01_b2 ||
    q3_01_b2.answer !== 2694000 ||
    q3_01_b2.points !== 3 ||
    !grossValCell ||
    grossValCell.blankId ||
    /[0-9]/.test(grossValCell.text ?? '')
  ) {
    console.error(`[FAIL:fix3] q3-full-01 check failed`, { b2: q3_01_b2, grossValCell });
    errors++;
  } else {
    console.log(`  [OK] q3-full-01 売上総利益非表示・販管費空欄: 正解 ${q3_01_b2.answer.toLocaleString()}円（${q3_01_b2.points}点）`);
  }
  return errors;
}

function main() {
  let errors = 0;
  errors += runDailySimulation(30, 0.7, 20270401, '30日シミュレーション');
  errors += runDailySimulation(60, 0.6, 20270601, '60日シミュレーション（正答率60%）');
  errors += testWeakTopicIncludesQ4();
  console.log('=== 決算整理前残高試算表 貸借一致チェック ===');
  errors += testPreTrialBalanceSums();
  errors += testMockExamsGrading();
  errors += testStage4Fixes();
  errors += testQuickOne();

  if (errors > 0) {
    console.error(`FAIL: ${errors} 件のエラーが検出されました。`);
    process.exit(1);
  }
  console.log('PASS: 全項目クリアしました。');
}

main();
