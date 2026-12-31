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
];
