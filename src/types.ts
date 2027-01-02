export type SectionType = 'q1' | 'q2' | 'q3' | 'q4' | 'q5';
export type SubjectType = '商業簿記' | '工業簿記';
export type Difficulty = 'basic' | 'standard' | 'advanced';

export interface JournalLine {
  account: string;
  amount: number;
}

export interface JournalQuestion {
  id: string;
  targetYear: number;
  version: string;
  section: 'q1' | 'q4';
  subject: SubjectType;
  category: string;
  topic: string;
  difficulty: Difficulty;
  prompt: string;
  debit: JournalLine[];
  credit: JournalLine[];
  accountOptions: string[];
  summary: string;
  explanationSteps: string[];
  examTip?: string;
  patternTag?: string;
  points: number;
}

export interface TableBlank {
  id: string;
  label: string;
  prompt: string;
  inputType: 'number' | 'select';
  options?: string[];
  answer: number | string;
  unit?: string;
  points: number;
  explanation: string;
}

export interface TableCell {
  text?: string;
  blankId?: string;
  align?: 'left' | 'right' | 'center';
  bold?: boolean;
  colSpan?: number;
  muted?: boolean;
  subHeader?: boolean;
}

export interface TableRow {
  cells: TableCell[];
  highlight?: 'total' | 'subtotal' | 'header';
}

export interface AdjustingEntry {
  label: string;
  debit: { account: string; amount: number }[];
  credit: { account: string; amount: number }[];
}

export interface TableUnit {
  id: string;
  targetYear: number;
  version: string;
  section: 'q2' | 'q3' | 'q4' | 'q5';
  subject: SubjectType;
  category: string;
  topic: string;
  difficulty: Difficulty;
  isFullSet: boolean;
  title: string;
  prompt: string;
  notes?: string[];
  columns: { label: string; align?: 'left' | 'right' | 'center'; width?: string }[];
  rows: TableRow[];
  blanks: TableBlank[];
  summary: string;
  explanationSteps: string[];
  totalPoints: number;
}

export interface MockExamSet {
  id: string;
  title: string;
  description: string;
  difficultyLabel: string;
  category?: 'expected' | 'past_style';
  sourceNote?: string;
  /** 第1問: 商業の仕訳（5問 × 4点 = 20点） */
  q1Ids: string[];
  /** 第2問: 商業の個別論点（20点） */
  q2Id: string;
  /** 第3問: 決算（20点） */
  q3Id: string;
  /** 第4問（前半）: 工業の仕訳（3問 × 4点 = 12点） */
  q4JournalIds: string[];
  /** 第4問（後半）: 工業の原価計算表（16点） */
  q4TableId: string;
  /** 第5問: 標準・直接原価計算など（12点） */
  q5Id: string;
}

export interface JournalUserAnswer {
  debit: { account: string; amount: string }[];
  credit: { account: string; amount: string }[];
}

export interface TableUserAnswer {
  blanks: Record<string, string>;
}

export interface AttemptRecord {
  id: string;
  questionId: string;
  section: SectionType;
  subject?: SubjectType;
  category?: string;
  topic: string;
  difficulty: Difficulty;
  isCorrect: boolean;
  earnedPoints: number;
  maxPoints: number;
  mode: 'today' | 'quick' | 'topic' | 'review' | 'exam';
  timestamp: number;
  durationSec?: number;
  wrongBlankIds?: string[];
}

export interface ReviewItem {
  questionId: string;
  section: SectionType;
  subject?: SubjectType;
  category?: string;
  topic: string;
  nextReviewAt: number;
  intervalDays: number;
  consecutiveCorrect: number;
  wrongCount: number;
  lastResult: boolean;
  updatedAt: number;
}

export interface MockExamRecord {
  id: string;
  setId: string;
  title: string;
  kind: 'fixed' | 'random';
  q1Score: number;
  q2Score: number;
  q3Score: number;
  q4Score: number;
  q5Score: number;
  commercialScore: number;
  industrialScore: number;
  totalScore: number;
  passed: boolean;
  durationSec: number;
  completedAt: number;
  q1Ids: string[];
  q2Id: string;
  q3Id: string;
  q4JournalIds: string[];
  q4TableId: string;
  q5Id: string;
  sectionTimeSec?: Partial<Record<SectionType, number>>;
  wrongQ1Ids?: string[];
  wrongQ4JournalIds?: string[];
  q2WrongBlankIds?: string[];
  q3WrongBlankIds?: string[];
  q4WrongBlankIds?: string[];
  q5WrongBlankIds?: string[];
}

export type QuestionFontSize = 'sm' | 'md' | 'lg';
export type QuickSubjectMode = 'auto' | SubjectType;

export interface AppSettings {
  hideCalcInExam: boolean;
  lastBackupAt: number | null;
  questionFontSize?: QuestionFontSize;
  soundEnabled?: boolean;
  examDate?: string | null;
  quickCorrectCount?: number;
  quickSubjectMode?: QuickSubjectMode;
}

export type CardCategory =
  | 'asset'
  | 'liability_equity'
  | 'revenue_expense'
  | 'consolidation_tax'
  | 'cost_element'
  | 'costing_method'
  | 'variance_analysis';

export interface CardDefinition {
  id: string;
  category: CardCategory;
  categoryLabel: string;
  name: string;
  emoji: string;
  description: string;
  example: string;
  flavor: string;
  color: string;
  emojiBg: string;
  aliases?: string[];
  derivedNames?: string[];
}

export interface CardOwnedRecord {
  cardId: string;
  count: number;
  firstObtainedAt: number;
  lastObtainedAt: number;
}

export interface BackupPayload {
  format: 'boki2-backup';
  schemaVersion: 1;
  exportedAt: number;
  attempts: AttemptRecord[];
  reviewQueue: ReviewItem[];
  mockExams: MockExamRecord[];
  settings: AppSettings;
  cardCollection?: Record<string, CardOwnedRecord>;
}

export type CalcSizeMode = 'mini' | 'normal' | 'large';

export interface CalcState {
  display: string;
  accumulator: number | null;
  pendingOp: '+' | '-' | '×' | '÷' | null;
  resetOnNextDigit: boolean;
  recalledValue: boolean;
  memory: number;
  grandTotal: number;
  expression: string;
  sizeMode: CalcSizeMode;
  dockSide: 'right' | 'left';
}

export type AppView =
  | 'home'
  | 'today'
  | 'topics'
  | 'study'
  | 'question-picker'
  | 'mock-select'
  | 'mock-exam'
  | 'mock-result'
  | 'history'
  | 'cards';

export type CalcTargetSetter = (value: string) => void;
