import {
  CATEGORIES_BY_SUBJECT,
  COMMERCIAL_CATEGORIES,
  INDUSTRIAL_CATEGORIES,
} from '../config/examConfig';
import type { Difficulty, JournalQuestion, SubjectType } from '../types';

export interface DynamicJournalTemplate {
  id: string;
  section: 'q1' | 'q4';
  subject: SubjectType;
  category: string;
  topic: string;
  difficulty: Difficulty;
  title: string;
  generate: (rand: () => number, instanceId: string) => JournalQuestion;
}

export function seededRand(seed: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createDynamicInstanceId(templateId: string): string {
  const nonce = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  return `${templateId}~${nonce}`;
}

function pickInt(rand: () => number, min: number, max: number, step = 1): number {
  const count = Math.floor((max - min) / step) + 1;
  return min + Math.floor(rand() * count) * step;
}

/** 2級（商業・工業）の数値ランダム仕訳テンプレート（8種） */
export const DYNAMIC_JOURNAL_TEMPLATES: DynamicJournalTemplate[] = [
  {
    id: 'dyn-cm-allowance',
    section: 'q1',
    subject: '商業簿記',
    category: '引当金',
    topic: '貸倒引当金の設定（差額補充法・動的）',
    difficulty: 'basic',
    title: '貸倒引当金（差額補充法）',
    generate: (rand, instanceId) => {
      const ar = pickInt(rand, 800000, 2400000, 200000);
      const rate = pickInt(rand, 2, 4, 1);
      const target = (ar * rate) / 100;
      const existing = pickInt(rand, 5000, Math.max(5000, target - 5000), 5000);
      const add = target - existing;
      return {
        id: instanceId,
        targetYear: 2027,
        version: '2027-v1',
        section: 'q1',
        subject: '商業簿記',
        category: '引当金',
        topic: '貸倒引当金の設定（差額補充法）',
        difficulty: 'basic',
        prompt: `決算において、期末売掛金残高${ar.toLocaleString()}円に対して${rate}%の貸倒引当金を差額補充法で設定する。なお、整理前の貸倒引当金残高は${existing.toLocaleString()}円である。`,
        debit: [{ account: '貸倒引当金繰入', amount: add }],
        credit: [{ account: '貸倒引当金', amount: add }],
        accountOptions: ['貸倒引当金繰入', '貸倒引当金', '貸倒損失', '貸倒引当金戻入', '売掛金', '雑損'],
        summary: '差額補充法では、期末見積額から整理前残高を差し引いた不足額のみを繰り入れる。',
        explanationSteps: [
          `期末見積額：${ar.toLocaleString()}円 × ${rate}% ＝ ${target.toLocaleString()}円。`,
          `繰入額：${target.toLocaleString()}円 − ${existing.toLocaleString()}円 ＝ ${add.toLocaleString()}円。`,
        ],
        points: 4,
      };
    },
  },
  {
    id: 'dyn-cm-fx',
    section: 'q1',
    subject: '商業簿記',
    category: '外貨建取引',
    topic: '外貨建売掛金の期末換算（動的）',
    difficulty: 'standard',
    title: '外貨建売掛金の期末換算',
    generate: (rand, instanceId) => {
      const usd = pickInt(rand, 1000, 5000, 1000);
      const baseRate = pickInt(rand, 140, 155, 1);
      const diff = pickInt(rand, 2, 8, 1) * (rand() < 0.5 ? 1 : -1);
      const endRate = baseRate + diff;
      const gainLoss = Math.abs(usd * diff);
      const isGain = diff > 0;
      return {
        id: instanceId,
        targetYear: 2027,
        version: '2027-v1',
        section: 'q1',
        subject: '商業簿記',
        category: '外貨建取引',
        topic: '外貨建売掛金の期末換算',
        difficulty: 'standard',
        prompt: `決算日において、外貨建売掛金${usd.toLocaleString()}ドル（取引日レート1ドル＝${baseRate}円）を決算日レート1ドル＝${endRate}円で換算する。`,
        debit: [{ account: isGain ? '売掛金' : '為替差損', amount: gainLoss }],
        credit: [{ account: isGain ? '為替差益' : '売掛金', amount: gainLoss }],
        accountOptions: ['売掛金', '外貨建売掛金', '為替差益', '為替差損', '買掛金', '売上'],
        summary: '売掛金の円換算額が増えれば為替差益、減れば為替差損を計上する。',
        explanationSteps: [
          `取引日換算：${usd.toLocaleString()}ドル × ${baseRate}円 ＝ ${(usd * baseRate).toLocaleString()}円。`,
          `決算日換算：${usd.toLocaleString()}ドル × ${endRate}円 ＝ ${(usd * endRate).toLocaleString()}円。`,
          `差額：${gainLoss.toLocaleString()}円（${isGain ? '為替差益' : '為替差損'}）。`,
        ],
        points: 4,
      };
    },
  },
  {
    id: 'dyn-cm-oci-tax',
    section: 'q1',
    subject: '商業簿記',
    category: '税金・税効果',
    topic: 'その他有価証券と税効果（動的）',
    difficulty: 'advanced',
    title: 'その他有価証券の税効果会計',
    generate: (rand, instanceId) => {
      const cost = pickInt(rand, 500000, 1500000, 100000);
      const gain = pickInt(rand, 100000, 500000, 100000);
      const fair = cost + gain;
      const tax = Math.round(gain * 0.3);
      const net = gain - tax;
      return {
        id: instanceId,
        targetYear: 2027,
        version: '2027-v1',
        section: 'q1',
        subject: '商業簿記',
        category: '税金・税効果',
        topic: 'その他有価証券と税効果',
        difficulty: 'advanced',
        prompt: `当期首に取得したその他有価証券（取得原価${cost.toLocaleString()}円）の期末時価が${fair.toLocaleString()}円であった。全部純資産直入法・法定実効税率30%で税効果を含めた期末評価仕訳を行いなさい。`,
        debit: [{ account: 'その他有価証券', amount: gain }],
        credit: [
          { account: '繰延税金負債', amount: tax },
          { account: 'その他有価証券評価差額金', amount: net },
        ],
        accountOptions: ['その他有価証券', '繰延税金負債', '繰延税金資産', 'その他有価証券評価差額金', '法人税等調整額', '有価証券評価益'],
        summary: 'その他有価証券の評価益に対する税効果は、法人税等調整額ではなく評価差額金から直接控除する。',
        explanationSteps: [
          `評価差額：${fair.toLocaleString()} − ${cost.toLocaleString()} ＝ ${gain.toLocaleString()}円。`,
          `繰延税金負債：${gain.toLocaleString()} × 30% ＝ ${tax.toLocaleString()}円。`,
          `その他有価証券評価差額金：${gain.toLocaleString()} − ${tax.toLocaleString()} ＝ ${net.toLocaleString()}円。`,
        ],
        points: 4,
      };
    },
  },
  {
    id: 'dyn-cm-ppe-dep',
    section: 'q1',
    subject: '商業簿記',
    category: '有形固定資産',
    topic: '200%定率法の減価償却（動的）',
    difficulty: 'standard',
    title: '200%定率法の減価償却',
    generate: (rand, instanceId) => {
      const cost = pickInt(rand, 1000000, 3000000, 500000);
      const lifeChoice = rand() < 0.5 ? 5 : 4;
      const rate = lifeChoice === 5 ? 0.4 : 0.5;
      const dep = Math.round(cost * rate);
      return {
        id: instanceId,
        targetYear: 2027,
        version: '2027-v1',
        section: 'q1',
        subject: '商業簿記',
        category: '有形固定資産',
        topic: '200%定率法の減価償却',
        difficulty: 'standard',
        prompt: `当期首に取得した備品（取得原価${cost.toLocaleString()}円、耐用年数${lifeChoice}年、残存価額ゼロ、200%定率法・間接法）について、当期末の減価償却仕訳を行いなさい。`,
        debit: [{ account: '減価償却費', amount: dep }],
        credit: [{ account: '備品減価償却累計額', amount: dep }],
        accountOptions: ['減価償却費', '備品減価償却累計額', '備品', '減価償却累計額', '建物減価償却累計額', '修繕費'],
        summary: '200%定率法の償却率は「1÷耐用年数×2」で算定し、第1期は取得原価に掛ける。',
        explanationSteps: [
          `償却率：1 ÷ ${lifeChoice}年 × 2 ＝ ${(rate * 100).toFixed(0)}%。`,
          `当期減価償却費：${cost.toLocaleString()} × ${(rate * 100).toFixed(0)}% ＝ ${dep.toLocaleString()}円。`,
        ],
        points: 4,
      };
    },
  },
  {
    id: 'dyn-in-oh-alloc',
    section: 'q4',
    subject: '工業簿記',
    category: '製造間接費の配賦と差異',
    topic: '製造間接費の予定配賦（動的）',
    difficulty: 'basic',
    title: '製造間接費の予定配賦',
    generate: (rand, instanceId) => {
      const rate = pickInt(rand, 800, 1600, 200);
      const hours = pickInt(rand, 150, 400, 50);
      const total = rate * hours;
      return {
        id: instanceId,
        targetYear: 2027,
        version: '2027-v1',
        section: 'q4',
        subject: '工業簿記',
        category: '製造間接費の配賦と差異',
        topic: '製造間接費の予定配賦',
        difficulty: 'basic',
        prompt: `製造間接費の予定配賦率は直接作業時間あたり${rate.toLocaleString()}円/時である。当月の実際直接作業時間が${hours}時間であったとき、予定配賦の仕訳を行いなさい。`,
        debit: [{ account: '仕掛品', amount: total }],
        credit: [{ account: '製造間接費', amount: total }],
        accountOptions: ['仕掛品', '製造間接費', '製品', '製造間接費配賦差異', '賃金', '売上原価'],
        summary: '予定配賦額は「予定配賦率 × 実際直接作業時間」で計算し、仕掛品へ振り替える。',
        explanationSteps: [
          `予定配賦額：${rate.toLocaleString()}円/時 × ${hours}時間 ＝ ${total.toLocaleString()}円。`,
        ],
        points: 4,
      };
    },
  },
  {
    id: 'dyn-in-oh-var',
    section: 'q4',
    subject: '工業簿記',
    category: '製造間接費の配賦と差異',
    topic: '製造間接費配賦差異の計上（動的）',
    difficulty: 'standard',
    title: '製造間接費配賦差異',
    generate: (rand, instanceId) => {
      const planned = pickInt(rand, 300000, 600000, 50000);
      const diff = pickInt(rand, 15000, 50000, 5000);
      const isUnfav = rand() < 0.5;
      const actual = isUnfav ? planned + diff : planned - diff;
      return {
        id: instanceId,
        targetYear: 2027,
        version: '2027-v1',
        section: 'q4',
        subject: '工業簿記',
        category: '製造間接費の配賦と差異',
        topic: '製造間接費配賦差異の計上',
        difficulty: 'standard',
        prompt: `製造間接費の実際発生額が${actual.toLocaleString()}円、仕掛品への予定配賦額が${planned.toLocaleString()}円であった。配賦差異を把握する仕訳を行いなさい。`,
        debit: [{ account: isUnfav ? '製造間接費配賦差異' : '製造間接費', amount: diff }],
        credit: [{ account: isUnfav ? '製造間接費' : '製造間接費配賦差異', amount: diff }],
        accountOptions: ['製造間接費配賦差異', '製造間接費', '仕掛品', '売上原価', '原価差異', '賃率差異'],
        summary: isUnfav ? '実際＞予定は借方差異（不利差異）。' : '予定＞実際は貸方差異（有利差異）。',
        explanationSteps: [
          `予定配賦${planned.toLocaleString()}円 − 実際発生${actual.toLocaleString()}円 ＝ ${isUnfav ? '−' : '＋'}${diff.toLocaleString()}円（${isUnfav ? '不利差異' : '有利差異'}）。`,
        ],
        points: 4,
      };
    },
  },
  {
    id: 'dyn-in-mat-var',
    section: 'q4',
    subject: '工業簿記',
    category: '材料費',
    topic: '予定消費価格による材料消費（動的）',
    difficulty: 'basic',
    title: '予定消費価格による材料消費',
    generate: (rand, instanceId) => {
      const price = pickInt(rand, 300, 800, 100);
      const qty = pickInt(rand, 120, 350, 10);
      const total = price * qty;
      return {
        id: instanceId,
        targetYear: 2027,
        version: '2027-v1',
        section: 'q4',
        subject: '工業簿記',
        category: '材料費',
        topic: '予定消費価格による材料消費',
        difficulty: 'basic',
        prompt: `材料の予定消費価格は${price}円/kgである。当月に直接材料として${qty}kgを消費したときの仕訳を行いなさい。`,
        debit: [{ account: '仕掛品', amount: total }],
        credit: [{ account: '材料', amount: total }],
        accountOptions: ['仕掛品', '材料', '製造間接費', '材料消費価格差異', '製品', '買掛金'],
        summary: '予定消費価格×実際消費数量を直接材料費として仕掛品へ計上する。',
        explanationSteps: [
          `予定消費額：${price}円/kg × ${qty}kg ＝ ${total.toLocaleString()}円。`,
        ],
        points: 4,
      };
    },
  },
  {
    id: 'dyn-in-lab-var',
    section: 'q4',
    subject: '工業簿記',
    category: '労務費',
    topic: '直接工の賃率差異（動的）',
    difficulty: 'standard',
    title: '直接工の賃率差異',
    generate: (rand, instanceId) => {
      const stdRate = pickInt(rand, 1000, 1600, 100);
      const rateDiff = pickInt(rand, 50, 150, 50) * (rand() < 0.5 ? 1 : -1);
      const actRate = stdRate + rateDiff;
      const hours = pickInt(rand, 200, 400, 20);
      const diff = Math.abs(rateDiff * hours);
      const isUnfav = rateDiff > 0;
      return {
        id: instanceId,
        targetYear: 2027,
        version: '2027-v1',
        section: 'q4',
        subject: '工業簿記',
        category: '労務費',
        topic: '直接工の賃率差異',
        difficulty: 'standard',
        prompt: `予定賃率${stdRate.toLocaleString()}円/時、実際賃率${actRate.toLocaleString()}円/時、当月の実際作業時間が${hours}時間であった。賃率差異を計上する仕訳を行いなさい。`,
        debit: [{ account: isUnfav ? '賃率差異' : '賃金', amount: diff }],
        credit: [{ account: isUnfav ? '賃金' : '賃率差異', amount: diff }],
        accountOptions: ['賃率差異', '賃金', '仕掛品', '作業時間差異', '製造間接費', '売上原価'],
        summary: '賃率差異＝(予定賃率−実際賃率)×実際作業時間。プラスなら有利（貸方）、マイナスなら不利（借方）。',
        explanationSteps: [
          `賃率差異：(${stdRate.toLocaleString()} − ${actRate.toLocaleString()}) × ${hours}時間 ＝ ${isUnfav ? '−' : '＋'}${diff.toLocaleString()}円（${isUnfav ? '不利差異' : '有利差異'}）。`,
        ],
        points: 4,
      };
    },
  },
];

export const DYNAMIC_JOURNAL_TEMPLATE_MAP: Record<string, DynamicJournalTemplate> =
  Object.fromEntries(DYNAMIC_JOURNAL_TEMPLATES.map((t) => [t.id, t]));

export function isDynamicJournalId(id: string): boolean {
  const sep = id.indexOf('~');
  if (sep <= 0) return false;
  return Boolean(DYNAMIC_JOURNAL_TEMPLATE_MAP[id.slice(0, sep)]);
}

export function resolveDynamicJournalQuestion(id: string): JournalQuestion | undefined {
  const sep = id.indexOf('~');
  if (sep <= 0) return undefined;
  const tpl = DYNAMIC_JOURNAL_TEMPLATE_MAP[id.slice(0, sep)];
  if (!tpl) return undefined;
  return tpl.generate(seededRand(id), id);
}

export { CATEGORIES_BY_SUBJECT, COMMERCIAL_CATEGORIES, INDUSTRIAL_CATEGORIES };
