import {
  CATEGORIES_BY_SUBJECT,
  COMMERCIAL_CATEGORIES,
  EXAM_SECTIONS,
  EXAM_TOTAL_POINTS,
  FORBIDDEN_HAND_BILL_TERMS,
  INDUSTRIAL_CATEGORIES,
  isValidCategoryForSubject,
} from '../src/config/examConfig';
import { ALL_ACCOUNTS } from '../src/data/accounts';
import { CARD_CATALOG, CARD_CATEGORIES } from '../src/data/cardCatalog';
import { DYNAMIC_JOURNAL_TEMPLATES } from '../src/data/dynamicJournalTemplates';
import { DYNAMIC_TABLE_TEMPLATES } from '../src/data/dynamicTableTemplates';
import { JOURNAL_QUESTIONS } from '../src/data/journalQuestions';
import { FIXED_MOCK_EXAMS } from '../src/data/mockExams';
import { ALL_TABLE_UNITS } from '../src/data/tableUnits';

const REGISTERED_ACCOUNTS = new Set(ALL_ACCOUNTS);

interface Issue {
  id: string;
  check: string;
  detail: string;
}

const errors: Issue[] = [];
const warnings: Issue[] = [];

function fail(id: string, check: string, detail: string) {
  errors.push({ id, check, detail });
}

function warn(id: string, check: string, detail: string) {
  warnings.push({ id, check, detail });
}

const FORBIDDEN_OUT_OF_SCOPE_TERMS = [
  '市場販売目的',
  '製品マスター',
  '受注制作',
  '繰延内部利益',
  '新株予約権',
  '社債発行費',
  '社債発行差金',
  '株式交付費償却',
  '割引発行',
  '打歩発行',
  '買入償還',
  '抽選償還',
  '圧縮積立金',
  '積立金方式',
  'ストック・オプション',
  '資産除去債務',
  '減損会計',
  '減損損失',
  '包括利益',
  '連産品',
  '活動基準原価計算',
  '事業部制',
  '振替価格',
  '正味現在価値',
  '内部利益率',
  '経済的発注量',
  '負ののれん',
  '自己株式',
  '事業譲渡益',
  '事業譲渡損',
  '利息法',
  '初期直接費用',
  '原価比例法',
] as const;

const FORBIDDEN_ACCOUNT_NAMES = new Set<string>([
  '外貨預金',
  '外貨建売掛金',
  '外貨建買掛金',
  '事業譲渡益',
  '事業譲渡損',
  '負ののれん発生益',
  '繰延内部利益',
  '繰延内部利益戻入',
  '繰延内部利益繰入',
  '株式交付費償却',
]);

function containsForbiddenBillTerm(text: string): string | null {
  for (const term of FORBIDDEN_HAND_BILL_TERMS) {
    if (text.includes(term)) return term;
  }
  return null;
}

function containsOutOfScopeTerm(text: string): string | null {
  for (const term of FORBIDDEN_OUT_OF_SCOPE_TERMS) {
    if (text.includes(term)) return term;
  }
  return null;
}

// 1. Unique ID checks across ALL items
const seenIds = new Set<string>();
const registerId = (id: string, kind: string) => {
  if (!id || id.trim() === '') {
    fail(kind, 'empty-id', `Empty ID in ${kind}`);
    return;
  }
  if (seenIds.has(id)) {
    fail(id, 'duplicate-id', `Duplicate ID found in ${kind}: ${id}`);
  }
  seenIds.add(id);
};

// 2. Journal question audits (debit/credit balance, explanations, subject/category, forbidden terms)
for (const q of JOURNAL_QUESTIONS) {
  registerId(q.id, 'journal');
  if (!isValidCategoryForSubject(q.subject, q.category)) {
    fail(q.id, 'invalid-category', `${q.subject} / "${q.category}" is not in examConfig`);
  }
  if (q.debit.length === 0 || q.credit.length === 0) {
    fail(q.id, 'journal-empty-side', 'Debit or credit lines are empty');
  }
  const dSum = q.debit.reduce((s, l) => s + l.amount, 0);
  const cSum = q.credit.reduce((s, l) => s + l.amount, 0);
  if (dSum <= 0 || cSum <= 0) {
    fail(q.id, 'journal-positive', `Non-positive debit=${dSum} or credit=${cSum}`);
  }
  if (dSum !== cSum) {
    fail(q.id, 'journal-balance', `Debit=${dSum} !== Credit=${cSum}`);
  }
  if (!q.summary.trim() || q.explanationSteps.length === 0) {
    fail(q.id, 'missing-explanation', 'Missing summary or explanationSteps');
  }
  const optionSet = new Set(q.accountOptions);
  for (const line of [...q.debit, ...q.credit]) {
    if (!REGISTERED_ACCOUNTS.has(line.account)) {
      fail(q.id, 'unregistered-account', `Answer account "${line.account}" is missing from src/data/accounts.ts`);
    }
    if (!optionSet.has(line.account)) {
      fail(q.id, 'missing-option', `Answer account "${line.account}" is missing from accountOptions`);
    }
  }
  for (const opt of q.accountOptions) {
    if (!REGISTERED_ACCOUNTS.has(opt)) {
      fail(q.id, 'unregistered-option', `accountOptions entry "${opt}" is missing from src/data/accounts.ts`);
    }
  }
  const textBlob = [
    q.topic,
    q.prompt,
    q.summary,
    ...q.explanationSteps,
    ...q.debit.map((l) => l.account),
    ...q.credit.map((l) => l.account),
    ...q.accountOptions,
  ].join(' ');
  const hit = containsForbiddenBillTerm(textBlob);
  if (hit) {
    fail(q.id, 'forbidden-bill-term', `Contains 2027-excluded hand bill term: "${hit}"`);
  }
  const contentOnlyBlob = [
    q.topic,
    q.prompt,
    q.summary,
    q.examTip ?? '',
    ...q.explanationSteps,
    ...q.debit.map((l) => l.account),
    ...q.credit.map((l) => l.account),
  ].join(' ');
  const scopeHit = containsOutOfScopeTerm(contentOnlyBlob);
  if (scopeHit) {
    fail(q.id, 'out-of-scope-term', `Contains 2027 Level-2 out-of-scope term: "${scopeHit}"`);
  }
  const optionScopeHit = containsOutOfScopeTerm(q.accountOptions.join(' '));
  if (optionScopeHit) {
    fail(q.id, 'out-of-scope-option', `accountOptions contains out-of-scope term: "${optionScopeHit}"`);
  }
  for (const opt of q.accountOptions) {
    if (FORBIDDEN_ACCOUNT_NAMES.has(opt)) {
      fail(q.id, 'forbidden-option-account', `accountOptions contains forbidden account: "${opt}"`);
    }
  }
  if (textBlob.includes('小切手')) {
    warn(q.id, 'paper-check-term', 'Mentions 小切手 (verify 2027 syllabus compatibility)');
  }
}

// 3. Dynamic journal templates sanity check
for (const tpl of DYNAMIC_JOURNAL_TEMPLATES) {
  registerId(tpl.id, 'dynamic-journal-template');
  const sample = tpl.generate(() => 0.5, `${tpl.id}~audit`);
  const dSum = sample.debit.reduce((s, l) => s + l.amount, 0);
  const cSum = sample.credit.reduce((s, l) => s + l.amount, 0);
  if (dSum !== cSum || dSum <= 0) {
    fail(tpl.id, 'dynamic-journal-balance', `Sample debit=${dSum} !== credit=${cSum}`);
  }
  if (!isValidCategoryForSubject(tpl.subject, tpl.category)) {
    fail(tpl.id, 'invalid-category', `${tpl.subject} / "${tpl.category}" is not in examConfig`);
  }
}

// 3b. Account picker registry (accounts.ts) forbidden/out-of-scope check
for (const acc of ALL_ACCOUNTS) {
  const billHit = containsForbiddenBillTerm(acc);
  if (billHit) {
    fail(`account:${acc}`, 'account-forbidden-bill-term', `Contains 2027-excluded hand bill term: "${billHit}"`);
  }
  const scopeHit = containsOutOfScopeTerm(acc);
  if (scopeHit) {
    fail(`account:${acc}`, 'account-out-of-scope-term', `Contains 2027 Level-2 out-of-scope term: "${scopeHit}"`);
  }
  if (FORBIDDEN_ACCOUNT_NAMES.has(acc)) {
    fail(`account:${acc}`, 'account-forbidden-name', `accounts.ts contains excluded/deprecated account: "${acc}"`);
  }
}

// 3c. Dynamic table templates sanity check (across multiple fixed seeds)
for (const tpl of DYNAMIC_TABLE_TEMPLATES) {
  registerId(tpl.id, 'dynamic-table-template');
  if (!isValidCategoryForSubject(tpl.subject, tpl.category)) {
    fail(tpl.id, 'invalid-category', `${tpl.subject} / "${tpl.category}" is not in examConfig`);
  }
  for (const seedVal of [0, 0.35, 0.5, 0.99]) {
    const sample = tpl.generate(() => seedVal, `${tpl.id}~audit${seedVal}`);
    const blankSum = sample.blanks.reduce((s, b) => s + b.points, 0);
    if (blankSum !== sample.totalPoints) {
      fail(tpl.id, 'dynamic-table-points', `Seed ${seedVal}: blankSum=${blankSum} !== totalPoints=${sample.totalPoints}`);
    }
    for (const b of sample.blanks) {
      if (typeof b.answer === 'number' && !Number.isInteger(b.answer)) {
        fail(tpl.id, 'dynamic-table-non-int', `Seed ${seedVal}: blank ${b.id} answer=${b.answer} is not an integer`);
      }
    }
    const blob = [sample.title, sample.topic, sample.prompt, ...(sample.notes ?? []), sample.summary, ...sample.explanationSteps].join(' ');
    const billHit = containsForbiddenBillTerm(blob);
    if (billHit) {
      fail(tpl.id, 'dynamic-table-forbidden-bill', `Seed ${seedVal}: contains "${billHit}"`);
    }
    const scopeHit = containsOutOfScopeTerm(blob);
    if (scopeHit) {
      fail(tpl.id, 'dynamic-table-out-of-scope', `Seed ${seedVal}: contains "${scopeHit}"`);
    }
  }
}

// 4. Table unit audits (points sum, full-set points match examConfig, colSpan, blanks, forbidden terms)
for (const unit of ALL_TABLE_UNITS) {
  registerId(unit.id, 'table');
  if (!isValidCategoryForSubject(unit.subject, unit.category)) {
    fail(unit.id, 'invalid-category', `${unit.subject} / "${unit.category}" is not in examConfig`);
  }
  const pointSum = unit.blanks.reduce((s, b) => s + b.points, 0);
  if (pointSum !== unit.totalPoints) {
    fail(unit.id, 'table-points-sum', `sum(blank.points)=${pointSum} !== totalPoints=${unit.totalPoints}`);
  }
  if (unit.isFullSet) {
    const targetPts = EXAM_SECTIONS[unit.section].tablePoints;
    if (targetPts !== undefined && unit.totalPoints !== targetPts) {
      fail(
        unit.id,
        'table-fullset-points',
        `Full ${unit.section} table expected ${targetPts}pt, got ${unit.totalPoints}pt`
      );
    }
  }
  const blankIds = new Set<string>();
  for (const b of unit.blanks) {
    if (blankIds.has(b.id)) fail(unit.id, 'blank-duplicate', `Duplicate blank id: ${b.id}`);
    blankIds.add(b.id);
    if (b.inputType === 'select') {
      if (!b.options || !b.options.includes(String(b.answer))) {
        fail(unit.id, 'blank-select-answer', `Blank ${b.id} answer "${b.answer}" not in options`);
      }
    } else if (typeof b.answer !== 'number' || !Number.isFinite(b.answer)) {
      fail(unit.id, 'blank-number-answer', `Blank ${b.id} invalid number answer: ${b.answer}`);
    }
    if (!b.explanation.trim()) {
      fail(unit.id, 'blank-explanation', `Blank ${b.id} missing explanation`);
    }
  }
  const refCounts = new Map<string, number>();
  unit.rows.forEach((row, rIdx) => {
    const spanSum = row.cells.reduce((s, c) => s + (c.colSpan ?? 1), 0);
    if (spanSum !== unit.columns.length) {
      fail(unit.id, 'table-colspan', `Row ${rIdx} colSpan=${spanSum} !== columns=${unit.columns.length}`);
    }
    for (const c of row.cells) {
      if (c.blankId) {
        if (!blankIds.has(c.blankId)) {
          fail(unit.id, 'unknown-blank-ref', `Row ${rIdx} references unknown blank "${c.blankId}"`);
        }
        refCounts.set(c.blankId, (refCounts.get(c.blankId) ?? 0) + 1);
      }
    }
  });
  for (const b of unit.blanks) {
    const cnt = refCounts.get(b.id) ?? 0;
    if (cnt !== 1) {
      fail(unit.id, 'blank-ref-count', `Blank ${b.id} referenced ${cnt} times (expected 1)`);
    }
  }
  const textBlob = [
    unit.title,
    unit.topic,
    unit.prompt,
    unit.summary,
    ...unit.explanationSteps,
    ...(unit.notes ?? []),
    ...unit.blanks.map((b) => `${b.label} ${b.prompt} ${b.explanation}`),
    ...unit.rows.flatMap((r) => r.cells.map((c) => (typeof c.text === 'string' ? c.text : ''))),
  ].join(' ');
  const hit = containsForbiddenBillTerm(textBlob);
  if (hit) {
    fail(unit.id, 'forbidden-bill-term', `Contains 2027-excluded hand bill term: "${hit}"`);
  }
  const scopeHit = containsOutOfScopeTerm(textBlob);
  if (scopeHit) {
    fail(unit.id, 'out-of-scope-term', `Contains 2027 Level-2 out-of-scope term: "${scopeHit}"`);
  }
}

// 4b. Pre-adjustment trial balance debit/credit equality across ALL table units
let tbPairsVerified = 0;
const sumSlashTrialBalanceLine = (line: string): { sum: number; labeledTotal: number | null } => {
  const labeledMatch = line.match(/合計([0-9,]+)円/);
  const labeledTotal = labeledMatch ? Number(labeledMatch[1].replace(/,/g, '')) : null;
  const body = line
    .replace(/^【[^】]*】/, '')
    .replace(/^[^:：]*[:：]/, '')
    .replace(/（[^）]*合計[^）]*）.*$/, '')
    .trim();
  const sum = body
    .split(/[/／]/)
    .map((tok) => tok.trim())
    .filter(Boolean)
    .reduce((acc, tok) => {
      const m = tok.match(/([0-9][0-9,]*)\s*$/);
      return acc + (m ? Number(m[1].replace(/,/g, '')) : 0);
    }, 0);
  return { sum, labeledTotal };
};
const tbPatterns: Array<[string, string, string]> = [
  ['整理前借方:', '整理前貸方:', ''],
  ['本店整理前借方:', '本店整理前貸方:', '(本店)'],
  ['支店整理前借方:', '支店整理前貸方:', '(支店)'],
  ['【決算整理前残高試算表（借方）】', '【決算整理前残高試算表（貸方）】', ''],
];
for (const unit of ALL_TABLE_UNITS) {
  const notes = unit.notes ?? [];
  for (const [dPrefix, cPrefix, tag] of tbPatterns) {
    const dLine = notes.find((l) => l.startsWith(dPrefix));
    const cLine = notes.find((l) => l.startsWith(cPrefix));
    if (!dLine && !cLine) continue;
    if (!dLine || !cLine) {
      fail(`${unit.id}${tag}`, 'tb-unpaired', `Trial balance missing matching side for "${dPrefix}" / "${cPrefix}"`);
      continue;
    }
    const dr = sumSlashTrialBalanceLine(dLine);
    const cr = sumSlashTrialBalanceLine(cLine);
    tbPairsVerified += 1;
    if (dr.sum <= 0 || cr.sum <= 0 || dr.sum !== cr.sum) {
      fail(`${unit.id}${tag}`, 'tb-balance', `Trial balance debit=${dr.sum} !== credit=${cr.sum}`);
    }
    if (dr.labeledTotal !== null && dr.labeledTotal !== dr.sum) {
      fail(`${unit.id}${tag}`, 'tb-debit-label', `Debit label=${dr.labeledTotal} !== computed=${dr.sum}`);
    }
    if (cr.labeledTotal !== null && cr.labeledTotal !== cr.sum) {
      fail(`${unit.id}${tag}`, 'tb-credit-label', `Credit label=${cr.labeledTotal} !== computed=${cr.sum}`);
    }
  }
}

// 5. (Dynamic table templates audited in section 3c across multiple seeds)

// 6. Exam config total points sanity check
const configSum = Object.values(EXAM_SECTIONS).reduce((s, c) => s + c.maxPoints, 0);
if (configSum !== EXAM_TOTAL_POINTS) {
  fail('examConfig', 'config-total-points', `sum(section.maxPoints)=${configSum} !== ${EXAM_TOTAL_POINTS}`);
}

// 7. Mock exam set integrity
const journalMap = new Map(JOURNAL_QUESTIONS.map((q) => [q.id, q]));
const tableMap = new Map(ALL_TABLE_UNITS.map((u) => [u.id, u]));
for (const set of FIXED_MOCK_EXAMS) {
  registerId(set.id, 'mock-exam');
  let pts = 0;
  for (const id of set.q1Ids) {
    const q = journalMap.get(id);
    if (!q) fail(set.id, 'mock-q1-missing', `Missing q1 id: ${id}`);
    else pts += q.points;
  }
  for (const id of set.q4JournalIds) {
    const q = journalMap.get(id);
    if (!q) fail(set.id, 'mock-q4j-missing', `Missing q4 journal id: ${id}`);
    else pts += q.points;
  }
  for (const [label, id] of [
    ['q2', set.q2Id],
    ['q3', set.q3Id],
    ['q4Table', set.q4TableId],
    ['q5', set.q5Id],
  ] as const) {
    const u = tableMap.get(id);
    if (!u) fail(set.id, `mock-${label}-missing`, `Missing ${label} id: ${id}`);
    else pts += u.totalPoints;
  }
  if (pts !== EXAM_TOTAL_POINTS) {
    fail(set.id, 'mock-total-points', `Total points=${pts} !== ${EXAM_TOTAL_POINTS}`);
  }
}

// 7b. Card catalog audit (7 categories, >=8 cards each, required fields, forbidden/excluded terms)
if (CARD_CATEGORIES.length !== 7) {
  fail('cards', 'card-category-count', `Expected 7 categories, got ${CARD_CATEGORIES.length}`);
}
for (const cat of CARD_CATEGORIES) {
  const catCards = CARD_CATALOG.filter((c) => c.category === cat.key);
  if (catCards.length < 8) {
    fail(cat.key, 'card-category-min', `Category "${cat.fullLabel}" has ${catCards.length} cards (< 8)`);
  }
  if (cat.total !== catCards.length) {
    fail(cat.key, 'card-category-total-sync', `Category "${cat.fullLabel}" meta.total=${cat.total} !== actual=${catCards.length}`);
  }
}
for (const card of CARD_CATALOG) {
  registerId(card.id, 'card');
  if (!card.name.trim() || !card.emoji.trim() || !card.description.trim() || !card.example.trim() || !card.flavor.trim()) {
    fail(card.id, 'card-missing-field', 'Missing required field (name/emoji/description/example/flavor)');
  }
  const blob = `${card.name} ${card.description} ${card.example} ${card.flavor} ${(card.derivedNames ?? []).join(' ')}`;
  const hit = containsForbiddenBillTerm(blob);
  if (hit) {
    fail(card.id, 'card-forbidden-bill-term', `Contains 2027-excluded hand bill term: "${hit}"`);
  }
  if (blob.includes('負ののれん') || blob.includes('内部利益')) {
    fail(card.id, 'card-excluded-term', `Contains excluded term (負ののれん / 内部利益)`);
  }
  const scopeHit = containsOutOfScopeTerm(blob);
  if (scopeHit) {
    fail(card.id, 'card-out-of-scope-term', `Contains 2027 Level-2 out-of-scope term: "${scopeHit}"`);
  }
}

// 8. Category count summary report
console.log('=== BOKI 2 Content Audit ===');
console.log(
  `Config total: ${configSum}pt (Q1:${EXAM_SECTIONS.q1.maxPoints} Q2:${EXAM_SECTIONS.q2.maxPoints} Q3:${EXAM_SECTIONS.q3.maxPoints} Q4:${EXAM_SECTIONS.q4.maxPoints} Q5:${EXAM_SECTIONS.q5.maxPoints})`
);
console.log(
  `Loaded: Journals=${JOURNAL_QUESTIONS.length}, DynamicJournals=${DYNAMIC_JOURNAL_TEMPLATES.length}, Tables=${ALL_TABLE_UNITS.length}, DynamicTables=${DYNAMIC_TABLE_TEMPLATES.length}, TrialBalances=${tbPairsVerified}, MockExams=${FIXED_MOCK_EXAMS.length}, Cards=${CARD_CATALOG.length}`
);
console.log('\n[カードコレクション 分類別枚数]');
for (const cat of CARD_CATEGORIES) {
  console.log(`  - ${cat.fullLabel} (${cat.key}): ${cat.total}枚`);
}
console.log(
  `Categories defined: 商業簿記=${COMMERCIAL_CATEGORIES.length}, 工業簿記=${INDUSTRIAL_CATEGORIES.length}`
);

for (const subject of ['商業簿記', '工業簿記'] as const) {
  console.log(`\n[${subject} カテゴリ別件数]`);
  for (const cat of CATEGORIES_BY_SUBJECT[subject]) {
    const jCnt = JOURNAL_QUESTIONS.filter((q) => q.subject === subject && q.category === cat).length;
    const tCnt = ALL_TABLE_UNITS.filter((u) => u.subject === subject && u.category === cat).length;
    if (jCnt + tCnt > 0) {
      console.log(`  - ${cat}: 仕訳${jCnt} / 表${tCnt} (計${jCnt + tCnt})`);
    }
  }
  const emptyCats = CATEGORIES_BY_SUBJECT[subject].filter((cat) => {
    const jCnt = JOURNAL_QUESTIONS.filter((q) => q.subject === subject && q.category === cat).length;
    const tCnt = ALL_TABLE_UNITS.filter((u) => u.subject === subject && u.category === cat).length;
    return jCnt + tCnt === 0;
  });
  if (emptyCats.length > 0) {
    warn(subject, 'empty-categories', `${emptyCats.length}/${CATEGORIES_BY_SUBJECT[subject].length} categories have 0 items yet (Stage 2+ will populate)`);
  }
}

if (warnings.length > 0) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const w of warnings) {
    console.log(`  [WARN] ${w.id} (${w.check}): ${w.detail}`);
  }
}

if (errors.length > 0) {
  console.error(`\nFAILED with ${errors.length} error(s):`);
  for (const e of errors) {
    console.error(`  [ERR] ${e.id} (${e.check}): ${e.detail}`);
  }
  process.exit(1);
}

console.log('\nPASS: All structural, balance, ID uniqueness, exam config, and forbidden-term checks passed.');
