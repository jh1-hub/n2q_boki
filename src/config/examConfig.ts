import type { SectionType, SubjectType } from '../types';

export interface SectionConfig {
  id: SectionType;
  label: string;
  shortLabel: string;
  title: string;
  subject: SubjectType;
  maxPoints: number;
  kind: 'journal' | 'table' | 'mixed';
  /** Number of journal questions in this section (q1 / q4) */
  journalCount?: number;
  /** Points per journal question in this section (q1 / q4) */
  journalPointsEach?: number;
  /** Points allocated to the table unit in this section (q2 / q3 / q4 / q5) */
  tablePoints?: number;
  description: string;
}

export const EXAM_APP_NAME = 'BOKI 2';
export const EXAM_FULL_TITLE = 'BOKI 2 — 日商簿記2級 CBT対策';
export const EXAM_SYLLABUS_LABEL =
  '2027年4月適用の商工会議所簿記検定 出題区分表（2級）準拠';

export const EXAM_DURATION_MINUTES = 90;
export const EXAM_DURATION_SEC = EXAM_DURATION_MINUTES * 60;
export const EXAM_TOTAL_POINTS = 100;
export const EXAM_PASSING_SCORE = 70;

export const SUBJECT_LIST: readonly SubjectType[] = ['商業簿記', '工業簿記'] as const;

export const COMMERCIAL_CATEGORIES = [
  '現金預金・銀行勘定調整表',
  '債権・債権譲渡・電子記録債権',
  '有価証券',
  '有形固定資産',
  'ソフトウェア・研究開発',
  'リース',
  '引当金',
  '収益認識',
  'サービス業',
  '外貨建取引',
  '税金・税効果',
  '純資産・剰余金',
  '株主資本等変動計算書',
  '合併・事業譲渡',
  '本支店会計',
  '連結会計',
  '決算・財務諸表',
] as const;

export const INDUSTRIAL_CATEGORIES = [
  '原価の分類と勘定の流れ',
  '材料費',
  '労務費',
  '経費',
  '製造間接費の配賦と差異',
  '部門別計算',
  '個別原価計算',
  '単純総合原価計算',
  '工程別・組別・等級別原価計算',
  '仕損・減損',
  '製造原価報告書',
  '本社工場会計',
  '標準原価計算と差異分析',
  '直接原価計算',
  'CVP分析',
] as const;

export type CommercialCategory = (typeof COMMERCIAL_CATEGORIES)[number];
export type IndustrialCategory = (typeof INDUSTRIAL_CATEGORIES)[number];

export const CATEGORIES_BY_SUBJECT: Record<SubjectType, readonly string[]> = {
  商業簿記: COMMERCIAL_CATEGORIES,
  工業簿記: INDUSTRIAL_CATEGORIES,
};

/**
 * 日商簿記2級 試験構成の単一定義（問数・配点・分野・形式）
 * 合計: 20 + 20 + 20 + 28 + 12 = 100点 / 90分 / 70点合格
 */
export const EXAM_SECTIONS: Record<SectionType, SectionConfig> = {
  q1: {
    id: 'q1',
    label: '第1問',
    shortLabel: 'Q1',
    title: '商業の仕訳',
    subject: '商業簿記',
    maxPoints: 20,
    kind: 'journal',
    journalCount: 5,
    journalPointsEach: 4,
    description: '商業簿記の仕訳（5問 × 4点 = 20点）',
  },
  q2: {
    id: 'q2',
    label: '第2問',
    shortLabel: 'Q2',
    title: '商業の個別論点',
    subject: '商業簿記',
    maxPoints: 20,
    kind: 'table',
    tablePoints: 20,
    description: '商業簿記の個別論点・連結・株主資本等変動計算書など（20点）',
  },
  q3: {
    id: 'q3',
    label: '第3問',
    shortLabel: 'Q3',
    title: '決算',
    subject: '商業簿記',
    maxPoints: 20,
    kind: 'table',
    tablePoints: 20,
    description: '決算整理・財務諸表・精算表（20点）',
  },
  q4: {
    id: 'q4',
    label: '第4問',
    shortLabel: 'Q4',
    title: '工業の仕訳と原価計算',
    subject: '工業簿記',
    maxPoints: 28,
    kind: 'mixed',
    journalCount: 3,
    journalPointsEach: 4,
    tablePoints: 16,
    description: '工業簿記の仕訳（3問 × 4点 = 12点）＋原価計算（16点）＝ 28点',
  },
  q5: {
    id: 'q5',
    label: '第5問',
    shortLabel: 'Q5',
    title: '標準・直接原価計算など',
    subject: '工業簿記',
    maxPoints: 12,
    kind: 'table',
    tablePoints: 12,
    description: '標準原価計算・直接原価計算・CVP分析など（12点）',
  },
};

export const SECTION_ORDER: readonly SectionType[] = [
  'q1',
  'q2',
  'q3',
  'q4',
  'q5',
] as const;

export const SUBJECT_MAX_POINTS: Record<SubjectType, number> = {
  商業簿記: SECTION_ORDER.filter(
    (s) => EXAM_SECTIONS[s].subject === '商業簿記'
  ).reduce((sum, s) => sum + EXAM_SECTIONS[s].maxPoints, 0),
  工業簿記: SECTION_ORDER.filter(
    (s) => EXAM_SECTIONS[s].subject === '工業簿記'
  ).reduce((sum, s) => sum + EXAM_SECTIONS[s].maxPoints, 0),
};

export function getSectionConfig(section: SectionType): SectionConfig {
  return EXAM_SECTIONS[section];
}

export function getSectionSubject(section: SectionType): SubjectType {
  return EXAM_SECTIONS[section].subject;
}

export function isValidCategoryForSubject(
  subject: SubjectType,
  category: string
): boolean {
  return CATEGORIES_BY_SUBJECT[subject].includes(category);
}

/**
 * 2027年4月以降に廃止となる「手形」関連の禁止キーワード（品質検査スクリプト用）。
 * ※電子記録債権・電子記録債務は出題対象のため除外。
 */
export const FORBIDDEN_HAND_BILL_TERMS = [
  '約束手形',
  '為替手形',
  '受取手形',
  '支払手形',
  '裏書譲渡',
  '手形割引',
  '手形売却損',
  '営業外受取手形',
  '営業外支払手形',
  '手形借入金',
  '手形貸付金',
  '荷為替手形',
] as const;
