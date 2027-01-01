import type { Difficulty, SubjectType, TableUnit } from '../types';
import { seededRand } from './dynamicJournalTemplates';

export interface DynamicTableTemplate {
  id: string;
  section: 'q2' | 'q3' | 'q4' | 'q5';
  subject: SubjectType;
  category: string;
  topic: string;
  difficulty: Difficulty;
  title: string;
  generate: (rand: () => number, instanceId: string) => TableUnit;
}

export function createDynamicTableInstanceId(templateId: string): string {
  const nonce = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  return `${templateId}~${nonce}`;
}

function pickInt(rand: () => number, min: number, max: number, step = 1): number {
  const count = Math.floor((max - min) / step) + 1;
  return min + Math.floor(rand() * count) * step;
}

/** 2級（商業・工業）の数値ランダム表テンプレート（4種） */
export const DYNAMIC_TABLE_TEMPLATES: DynamicTableTemplate[] = [
  {
    id: 'dyn-tbl-q2-allowance-tax',
    section: 'q2',
    subject: '商業簿記',
    category: '税金・税効果',
    topic: '税効果会計（引当金限度超過・その他有価証券・動的）',
    difficulty: 'standard',
    title: '税効果会計（動的計算）',
    generate: (rand, instanceId) => {
      const prevExcess = pickInt(rand, 100000, 300000, 50000);
      const excessInc = pickInt(rand, 50000, 250000, 50000);
      const currExcess = prevExcess + excessInc;
      const secGain = pickInt(rand, 200000, 600000, 100000);
      const dtaEnd = (currExcess * 30) / 100;
      const dtaAdd = (excessInc * 30) / 100;
      const ociNet = (secGain * 70) / 100;
      return {
        id: instanceId,
        targetYear: 2027,
        version: '2027-v1',
        section: 'q2',
        subject: '商業簿記',
        category: '税金・税効果',
        topic: '税効果会計（引当金限度超過・その他有価証券）',
        difficulty: 'standard',
        isFullSet: false,
        title: '税効果会計（繰延税金資産・評価差額金）',
        prompt:
          '次の資料にもとづき、税効果会計（法定実効税率30%）適用後の各金額（A〜C）を入力しなさい。',
        notes: [
          `貸倒引当金の損金算入限度超過額：前期末${prevExcess.toLocaleString()}円、当期末${currExcess.toLocaleString()}円（繰延税金資産の回収可能性に問題はない）。`,
          `その他有価証券（全部純資産直入法）：当期末の評価差額（含み益）は${secGain.toLocaleString()}円である。`,
        ],
        columns: [
          { label: '項目', align: 'left' },
          { label: '金額（円）', align: 'right' },
        ],
        rows: [
          {
            cells: [
              { text: '繰延税金資産（貸倒引当金超過分・当期末残高）', bold: true },
              { blankId: 'b1', align: 'right', bold: true },
            ],
          },
          {
            cells: [
              { text: '当期の法人税等調整額（繰延税金資産の増加額）', bold: true },
              { blankId: 'b2', align: 'right', bold: true },
            ],
          },
          {
            cells: [
              { text: 'その他有価証券評価差額金（当期末残高）', bold: true },
              { blankId: 'b3', align: 'right', bold: true },
            ],
          },
        ],
        blanks: [
          {
            id: 'b1',
            label: 'A（繰延税金資産・期末）',
            prompt: '当期末の繰延税金資産（円）',
            inputType: 'number',
            answer: dtaEnd,
            unit: '円',
            points: 3,
            explanation: `当期末超過額${currExcess.toLocaleString()}円 × 30% ＝ ${dtaEnd.toLocaleString()}円。`,
          },
          {
            id: 'b2',
            label: 'B（法人税等調整額）',
            prompt: '当期の法人税等調整額（円）',
            inputType: 'number',
            answer: dtaAdd,
            unit: '円',
            points: 3,
            explanation: `(${currExcess.toLocaleString()} − ${prevExcess.toLocaleString()}) × 30% ＝ ${dtaAdd.toLocaleString()}円。`,
          },
          {
            id: 'b3',
            label: 'C（その他有価証券評価差額金）',
            prompt: 'その他有価証券評価差額金（円）',
            inputType: 'number',
            answer: ociNet,
            unit: '円',
            points: 4,
            explanation: `含み益${secGain.toLocaleString()}円 × (1 − 30%) ＝ ${ociNet.toLocaleString()}円。`,
          },
        ],
        summary:
          '引当金超過額の増加分は法人税等調整額（貸方）として処理し、その他有価証券の評価差額金は税率控除後の金額（70%）で純資産に表示します。',
        explanationSteps: [
          `当期末繰延税金資産：${currExcess.toLocaleString()} × 30% ＝ ${dtaEnd.toLocaleString()}円。`,
          `当期増加額（法人税等調整額）：${excessInc.toLocaleString()} × 30% ＝ ${dtaAdd.toLocaleString()}円。`,
          `その他有価証券評価差額金：${secGain.toLocaleString()} × 70% ＝ ${ociNet.toLocaleString()}円。`,
        ],
        totalPoints: 10,
      };
    },
  },
  {
    id: 'dyn-tbl-q3-inventory-loss',
    section: 'q3',
    subject: '商業簿記',
    category: '決算・財務諸表',
    topic: '売上原価算定と棚卸減耗損・商品評価損（動的）',
    difficulty: 'standard',
    title: '売上原価と減耗・評価損（動的計算）',
    generate: (rand, instanceId) => {
      const begInv = pickInt(rand, 300000, 600000, 50000);
      const purchases = pickInt(rand, 2000000, 4000000, 200000);
      const bookQty = pickInt(rand, 400, 800, 50);
      const shortage = pickInt(rand, 10, 40, 10);
      const actualQty = bookQty - shortage;
      const costPrice = pickInt(rand, 500, 1200, 100);
      const drop = pickInt(rand, 50, 100, 50);
      const nrv = costPrice - drop;
      const lossQty = shortage * costPrice;
      const lossVal = actualQty * drop;
      const cogs = begInv + purchases - actualQty * nrv;
      return {
        id: instanceId,
        targetYear: 2027,
        version: '2027-v1',
        section: 'q3',
        subject: '商業簿記',
        category: '決算・財務諸表',
        topic: '売上原価算定と棚卸減耗損・商品評価損',
        difficulty: 'standard',
        isFullSet: false,
        title: '売上原価（減耗・評価損の内訳）',
        prompt:
          '次の資料にもとづき、損益計算書に表示する各金額（A〜C）を入力しなさい。なお、棚卸減耗損および商品評価損は売上原価の内訳項目とする。',
        notes: [
          `期首商品棚卸高：${begInv.toLocaleString()}円、当期商品仕入高：${purchases.toLocaleString()}円。`,
          `期末商品：帳簿数量${bookQty}個（取得原価@${costPrice.toLocaleString()}円）、実地数量${actualQty}個、正味売却価額@${nrv.toLocaleString()}円。`,
        ],
        columns: [
          { label: '項目', align: 'left' },
          { label: '金額（円）', align: 'right' },
        ],
        rows: [
          {
            cells: [
              { text: '棚卸減耗損', bold: true },
              { blankId: 'b1', align: 'right', bold: true },
            ],
          },
          {
            cells: [
              { text: '商品評価損', bold: true },
              { blankId: 'b2', align: 'right', bold: true },
            ],
          },
          {
            cells: [
              { text: '売上原価（合計）', bold: true },
              { blankId: 'b3', align: 'right', bold: true },
            ],
          },
        ],
        blanks: [
          {
            id: 'b1',
            label: 'A（棚卸減耗損）',
            prompt: '棚卸減耗損（円）',
            inputType: 'number',
            answer: lossQty,
            unit: '円',
            points: 3,
            explanation: `(${bookQty} − ${actualQty})個 × @${costPrice.toLocaleString()}円 ＝ ${lossQty.toLocaleString()}円。`,
          },
          {
            id: 'b2',
            label: 'B（商品評価損）',
            prompt: '商品評価損（円）',
            inputType: 'number',
            answer: lossVal,
            unit: '円',
            points: 3,
            explanation: `実地${actualQty}個 × (@${costPrice.toLocaleString()} − @${nrv.toLocaleString()}) ＝ ${lossVal.toLocaleString()}円。`,
          },
          {
            id: 'b3',
            label: 'C（売上原価合計）',
            prompt: '売上原価の合計（円）',
            inputType: 'number',
            answer: cogs,
            unit: '円',
            points: 4,
            explanation: `${begInv.toLocaleString()} ＋ ${purchases.toLocaleString()} − (${actualQty} × ${nrv.toLocaleString()}) ＝ ${cogs.toLocaleString()}円。`,
          },
        ],
        summary:
          '棚卸減耗損は「減少数量×取得原価」、商品評価損は「実地数量×値下がり幅」で計算し、売上原価算入時は期末評価額（実地×正味売却価額）を控除した結果と一致します。',
        explanationSteps: [
          `棚卸減耗損：${shortage}個 × @${costPrice.toLocaleString()}円 ＝ ${lossQty.toLocaleString()}円。`,
          `商品評価損：${actualQty}個 × @${drop.toLocaleString()}円 ＝ ${lossVal.toLocaleString()}円。`,
          `売上原価：${begInv.toLocaleString()} ＋ ${purchases.toLocaleString()} − ${(actualQty * nrv).toLocaleString()} ＝ ${cogs.toLocaleString()}円。`,
        ],
        totalPoints: 10,
      };
    },
  },
  {
    id: 'dyn-tbl-q5-cvp',
    section: 'q5',
    subject: '工業簿記',
    category: 'CVP分析',
    topic: 'CVP分析（損益分岐点・安全余裕額・動的）',
    difficulty: 'standard',
    title: 'CVP分析（動的計算）',
    generate: (rand, instanceId) => {
      const price = pickInt(rand, 1000, 2000, 200);
      const varPct = pickInt(rand, 40, 60, 10);
      const unitVar = (price * varPct) / 100;
      const unitCM = price - unitVar;
      const bepQty = pickInt(rand, 1000, 2600, 200);
      const fixedCost = bepQty * unitCM;
      const extraQty = pickInt(rand, 200, 1000, 200);
      const actualQty = bepQty + extraQty;
      const bepSales = bepQty * price;
      const opProfit = extraQty * unitCM;
      const mosAmount = extraQty * price;
      return {
        id: instanceId,
        targetYear: 2027,
        version: '2027-v1',
        section: 'q5',
        subject: '工業簿記',
        category: 'CVP分析',
        topic: 'CVP分析（損益分岐点・安全余裕額）',
        difficulty: 'standard',
        isFullSet: false,
        title: 'CVP分析（損益分岐点・営業利益・安全余裕額）',
        prompt:
          '次の資料にもとづき、各金額（A〜C）を入力しなさい。',
        notes: [
          `販売単価：@${price.toLocaleString()}円、単位あたり変動費：@${unitVar.toLocaleString()}円。`,
          `月間固定費合計：${fixedCost.toLocaleString()}円、当月の実際販売量：${actualQty.toLocaleString()}個。`,
        ],
        columns: [
          { label: '項目', align: 'left' },
          { label: '金額（円）', align: 'right' },
        ],
        rows: [
          {
            cells: [
              { text: '損益分岐点売上高', bold: true },
              { blankId: 'b1', align: 'right', bold: true },
            ],
          },
          {
            cells: [
              { text: '当月の営業利益', bold: true },
              { blankId: 'b2', align: 'right', bold: true },
            ],
          },
          {
            cells: [
              { text: '安全余裕額', bold: true },
              { blankId: 'b3', align: 'right', bold: true },
            ],
          },
        ],
        blanks: [
          {
            id: 'b1',
            label: 'A（損益分岐点売上高）',
            prompt: '損益分岐点売上高（円）',
            inputType: 'number',
            answer: bepSales,
            unit: '円',
            points: 3,
            explanation: `単位貢献利益@${unitCM.toLocaleString()}円。固定費${fixedCost.toLocaleString()}÷@${unitCM.toLocaleString()}＝${bepQty.toLocaleString()}個。×@${price.toLocaleString()}＝${bepSales.toLocaleString()}円。`,
          },
          {
            id: 'b2',
            label: 'B（営業利益）',
            prompt: '当月の営業利益（円）',
            inputType: 'number',
            answer: opProfit,
            unit: '円',
            points: 3,
            explanation: `${actualQty.toLocaleString()}個 × @${unitCM.toLocaleString()}円 − ${fixedCost.toLocaleString()}円 ＝ ${opProfit.toLocaleString()}円。`,
          },
          {
            id: 'b3',
            label: 'C（安全余裕額）',
            prompt: '安全余裕額（円）',
            inputType: 'number',
            answer: mosAmount,
            unit: '円',
            points: 4,
            explanation: `実際売上高${(actualQty * price).toLocaleString()}円 − 損益分岐点売上高${bepSales.toLocaleString()}円 ＝ ${mosAmount.toLocaleString()}円。`,
          },
        ],
        summary:
          '損益分岐点販売量＝固定費÷単位貢献利益を軸に、安全余裕額（実際売上高−損益分岐点売上高）と営業利益（安全余裕販売量×単位貢献利益）を算出します。',
        explanationSteps: [
          `単位貢献利益：@${price.toLocaleString()} − @${unitVar.toLocaleString()} ＝ @${unitCM.toLocaleString()}円。`,
          `損益分岐点販売量：${fixedCost.toLocaleString()} ÷ @${unitCM.toLocaleString()} ＝ ${bepQty.toLocaleString()}個（売上高${bepSales.toLocaleString()}円）。`,
          `安全余裕額：(${actualQty.toLocaleString()} − ${bepQty.toLocaleString()})個 × @${price.toLocaleString()}円 ＝ ${mosAmount.toLocaleString()}円。`,
        ],
        totalPoints: 10,
      };
    },
  },
  {
    id: 'dyn-tbl-q5-fixed-adj',
    section: 'q5',
    subject: '工業簿記',
    category: '直接原価計算',
    topic: '固定費調整（動的）',
    difficulty: 'standard',
    title: '固定費調整（動的計算）',
    generate: (rand, instanceId) => {
      const prodQty = pickInt(rand, 800, 1600, 200);
      const deltas = [-200, -100, 100, 200];
      const delta = deltas[Math.floor(rand() * deltas.length)];
      const salesQty = prodQty - delta;
      const begQty = pickInt(rand, 300, 400, 100);
      const endQty = begQty + prodQty - salesQty;
      const fixedUnit = pickInt(rand, 400, 800, 100);
      const fixedOH = prodQty * fixedUnit;
      const directProfit = pickInt(rand, 400000, 1000000, 100000);
      const begFixed = begQty * fixedUnit;
      const endFixed = endQty * fixedUnit;
      const fullProfit = directProfit + endFixed - begFixed;
      return {
        id: instanceId,
        targetYear: 2027,
        version: '2027-v1',
        section: 'q5',
        subject: '工業簿記',
        category: '直接原価計算',
        topic: '固定費調整',
        difficulty: 'standard',
        isFullSet: false,
        title: '固定費調整（全部原価計算の営業利益）',
        prompt:
          '次の資料にもとづき、固定費調整の各金額（A〜C）を入力しなさい（仕掛品は存在せず、期首製品の固定製造原価単価は当期と同一とする）。',
        notes: [
          `直接原価計算の営業利益：${directProfit.toLocaleString()}円。`,
          `当期の固定製造原価発生額：${fixedOH.toLocaleString()}円、当期生産量：${prodQty.toLocaleString()}個、当期販売量：${salesQty.toLocaleString()}個。`,
          `期首製品数量：${begQty.toLocaleString()}個。`,
          '期首製品の固定製造原価単価は当期と同じとする。',
        ],
        columns: [
          { label: '項目', align: 'left' },
          { label: '金額（円）', align: 'right' },
        ],
        rows: [
          {
            cells: [
              { text: '期首製品に含まれる固定製造原価', bold: true },
              { blankId: 'b1', align: 'right', bold: true },
            ],
          },
          {
            cells: [
              { text: '期末製品に含まれる固定製造原価', bold: true },
              { blankId: 'b2', align: 'right', bold: true },
            ],
          },
          {
            cells: [
              { text: '全部原価計算の営業利益', bold: true },
              { blankId: 'b3', align: 'right', bold: true },
            ],
          },
        ],
        blanks: [
          {
            id: 'b1',
            label: 'A（期首製品固定製造原価）',
            prompt: '期首製品の固定製造原価（円）',
            inputType: 'number',
            answer: begFixed,
            unit: '円',
            points: 3,
            explanation: `固定製造原価単価@${fixedUnit.toLocaleString()}円 × 期首${begQty}個 ＝ ${begFixed.toLocaleString()}円。`,
          },
          {
            id: 'b2',
            label: 'B（期末製品固定製造原価）',
            prompt: '期末製品の固定製造原価（円）',
            inputType: 'number',
            answer: endFixed,
            unit: '円',
            points: 3,
            explanation: `期末数量${endQty}個 × @${fixedUnit.toLocaleString()}円 ＝ ${endFixed.toLocaleString()}円。`,
          },
          {
            id: 'b3',
            label: 'C（全部原価計算の営業利益）',
            prompt: '全部原価計算の営業利益（円）',
            inputType: 'number',
            answer: fullProfit,
            unit: '円',
            points: 4,
            explanation: `${directProfit.toLocaleString()} ＋ ${endFixed.toLocaleString()} − ${begFixed.toLocaleString()} ＝ ${fullProfit.toLocaleString()}円。`,
          },
        ],
        summary:
          '全部原価計算の営業利益 ＝ 直接原価計算の営業利益 ＋ 期末在庫の固定製造原価 − 期首在庫の固定製造原価。',
        explanationSteps: [
          `固定製造原価単価：${fixedOH.toLocaleString()} ÷ ${prodQty.toLocaleString()} ＝ @${fixedUnit.toLocaleString()}円。`,
          `期末製品数量：${begQty} ＋ ${prodQty} − ${salesQty} ＝ ${endQty}個。`,
          `固定費調整：${directProfit.toLocaleString()} ＋ ${endFixed.toLocaleString()} − ${begFixed.toLocaleString()} ＝ ${fullProfit.toLocaleString()}円。`,
        ],
        totalPoints: 10,
      };
    },
  },
];

export const DYNAMIC_TABLE_TEMPLATE_MAP: Record<string, DynamicTableTemplate> =
  Object.fromEntries(DYNAMIC_TABLE_TEMPLATES.map((t) => [t.id, t]));

export function isDynamicTableId(id: string): boolean {
  const sep = id.indexOf('~');
  if (sep <= 0) return false;
  return Boolean(DYNAMIC_TABLE_TEMPLATE_MAP[id.slice(0, sep)]);
}

export function resolveDynamicTableUnit(id: string): TableUnit | undefined {
  const sep = id.indexOf('~');
  if (sep <= 0) return undefined;
  const tpl = DYNAMIC_TABLE_TEMPLATE_MAP[id.slice(0, sep)];
  if (!tpl) return undefined;
  return tpl.generate(seededRand(id), id);
}
