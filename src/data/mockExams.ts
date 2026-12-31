import type { MockExamSet } from '../types';

/**
 * 日商簿記2級 CBT模擬試験セット（段階4で登録）
 * 構成は src/config/examConfig.ts に準拠:
 * q1: 商業の仕訳 20点 / q2: 商業の個別論点 20点 / q3: 決算 20点 /
 * q4: 工業の仕訳と原価計算 28点 / q5: 標準・直接原価計算など 12点（90分・70点合格）
 */
export const FIXED_MOCK_EXAMS: MockExamSet[] = [
  {
    id: 'mock-01',
    title: '第1回 CBT模擬試験（標準）',
    description:
      'Q1 商業仕訳（20点）・Q2 株主資本等変動計算書（20点）・Q3 損益計算書（20点）・Q4 工業仕訳＋単純総合原価計算（28点）・Q5 標準原価差異分析（12点）',
    difficultyLabel: '標準',
    category: 'expected',
    q1Ids: ['cm-cash-01', 'cm-rec-02', 'cm-sec-01', 'cm-ppe-02', 'cm-lse-01'],
    q2Id: 'q2-full-01',
    q3Id: 'q3-full-01',
    q4JournalIds: ['in-mat-01', 'in-lab-01', 'in-oh-02'],
    q4TableId: 'q4-full-01',
    q5Id: 'q5-full-01',
  },
  {
    id: 'mock-02',
    title: '第2回 CBT模擬試験（実戦）',
    description:
      'Q1 商業仕訳（20点）・Q2 連結財務諸表（20点）・Q3 貸借対照表（20点）・Q4 工業仕訳＋部門別計算（28点）・Q5 直接原価計算とCVP分析（12点）',
    difficultyLabel: '実戦',
    category: 'past_style',
    q1Ids: ['cm-int-04', 'cm-prv-01', 'cm-rev-02', 'cm-ma-02', 'cm-br-04'],
    q2Id: 'q2-full-02',
    q3Id: 'q3-full-02',
    q4JournalIds: ['in-exp-01', 'in-dept-02', 'in-job-01'],
    q4TableId: 'q4-full-02',
    q5Id: 'q5-full-02',
  },
  {
    id: 'mock-03',
    title: '第3回 CBT模擬試験（固定資産・リース・個別原価）',
    description:
      'Q1 商業仕訳（20点）・Q2 固定資産とリース（20点）・Q3 精算表（20点）・Q4 工業仕訳＋個別原価計算（28点）・Q5 標準原価計算の勘定記入（12点）',
    difficultyLabel: '標準',
    category: 'expected',
    q1Ids: ['cm-cash-06', 'cm-rec-06', 'cm-ppe-06', 'cm-lse-06', 'cm-srv-06'],
    q2Id: 'q2-full-03',
    q3Id: 'q3-full-03',
    q4JournalIds: ['in-flow-06', 'in-mat-06', 'in-job-06'],
    q4TableId: 'q4-full-03',
    q5Id: 'q5-full-03',
  },
  {
    id: 'mock-04',
    title: '第4回 CBT模擬試験（有価証券・税効果・本支店）',
    description:
      'Q1 商業仕訳（20点）・Q2 有価証券と税効果（20点）・Q3 本支店合併の財務諸表（20点）・Q4 工業仕訳＋工程別総合原価計算（28点）・Q5 直接原価計算のP/L（12点）',
    difficultyLabel: '実戦',
    category: 'past_style',
    q1Ids: ['cm-sec-06', 'cm-prv-06', 'cm-fx-06', 'cm-tax-06', 'cm-br-06'],
    q2Id: 'q2-full-04',
    q3Id: 'q3-full-04',
    q4JournalIds: ['in-lab-06', 'in-dept-06', 'in-proc-06'],
    q4TableId: 'q4-full-04',
    q5Id: 'q5-full-04',
  },
  {
    id: 'mock-05',
    title: '第5回 CBT模擬試験（連結・製造業決算・等級別）',
    description:
      'Q1 商業仕訳（20点）・Q2 連結精算表（20点）・Q3 製造業のP/L・B/S（20点）・Q4 工業仕訳＋等級別総合原価計算（28点）・Q5 CVP分析（12点）',
    difficultyLabel: '実戦',
    category: 'expected',
    q1Ids: ['cm-eq-06', 'cm-ma-06', 'cm-con-06', 'cm-ppe-07', 'cm-con-07'],
    q2Id: 'q2-full-05',
    q3Id: 'q3-full-05',
    q4JournalIds: ['in-multi-06', 'in-spoil-06', 'in-std-06'],
    q4TableId: 'q4-full-05',
    q5Id: 'q5-full-05',
  },
  {
    id: 'mock-06',
    title: '第6回 CBT模擬試験（複合論点・サービス業・高低点法）',
    description:
      'Q1 商業仕訳（20点）・Q2 銀行勘定調整表・外貨・収益認識（20点）・Q3 サービス業の財務諸表（20点）・Q4 工業仕訳＋製造原価報告書（28点）・Q5 高低点法による固変分解（12点）',
    difficultyLabel: '応用',
    category: 'past_style',
    q1Ids: ['cm-cash-07', 'cm-rec-07', 'cm-rev-07', 'cm-tax-07', 'cm-eq-07'],
    q2Id: 'q2-full-06',
    q3Id: 'q3-full-06',
    q4JournalIds: ['in-oh-07', 'in-hqf-07', 'in-std-07'],
    q4TableId: 'q4-full-06',
    q5Id: 'q5-full-06',
  },
];
