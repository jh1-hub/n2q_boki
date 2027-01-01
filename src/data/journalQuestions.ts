import {
  CATEGORIES_BY_SUBJECT,
  COMMERCIAL_CATEGORIES,
  INDUSTRIAL_CATEGORIES,
} from '../config/examConfig';
import type { JournalQuestion, SubjectType } from '../types';
import { COMMERCIAL_JOURNAL_PART1 } from './commercial/journalPart1';
import { COMMERCIAL_JOURNAL_PART2 } from './commercial/journalPart2';
import { COMMERCIAL_JOURNAL_PART3 } from './commercial/journalPart3';
import { COMMERCIAL_JOURNAL_EXTRA } from './commercial/journalExtra';
import { COMMERCIAL_JOURNAL_EXTRA2 } from './commercial/journalExtra2';
import { COMMERCIAL_JOURNAL_EXTRA3 } from './commercial/journalExtra3';
import { INDUSTRIAL_JOURNAL_PART1 } from './industrial/journalPart1';
import { INDUSTRIAL_JOURNAL_PART2 } from './industrial/journalPart2';
import { INDUSTRIAL_JOURNAL_EXTRA } from './industrial/journalExtra';
import { INDUSTRIAL_JOURNAL_EXTRA2 } from './industrial/journalExtra2';
import { INDUSTRIAL_JOURNAL_EXTRA3 } from './industrial/journalExtra3';
import { resolveDynamicJournalQuestion } from './dynamicJournalTemplates';

/**
 * 日商簿記2級 仕訳問題レジストリ（商業150問 ＋ 工業120問 ＝ 計270問）
 * 2027年4月適用 出題区分表（2級）準拠。手形は出題しない。リースは借手の使用権資産・リース負債で扱う。
 */
export const JOURNAL_QUESTIONS: JournalQuestion[] = [
  ...COMMERCIAL_JOURNAL_PART1,
  ...COMMERCIAL_JOURNAL_PART2,
  ...COMMERCIAL_JOURNAL_PART3,
  ...COMMERCIAL_JOURNAL_EXTRA,
  ...COMMERCIAL_JOURNAL_EXTRA2,
  ...COMMERCIAL_JOURNAL_EXTRA3,
  ...INDUSTRIAL_JOURNAL_PART1,
  ...INDUSTRIAL_JOURNAL_PART2,
  ...INDUSTRIAL_JOURNAL_EXTRA,
  ...INDUSTRIAL_JOURNAL_EXTRA2,
  ...INDUSTRIAL_JOURNAL_EXTRA3,
];

export const Q1_TOPIC_ORDER: readonly string[] = COMMERCIAL_CATEGORIES;
export const Q4_TOPIC_ORDER: readonly string[] = INDUSTRIAL_CATEGORIES;

export function normalizeCategory(category: string): string {
  return category.trim();
}

export function getJournalQuestionsBySubject(subject: SubjectType): JournalQuestion[] {
  return JOURNAL_QUESTIONS.filter((q) => q.subject === subject);
}

export function getJournalQuestionsByCategory(
  subject: SubjectType,
  category: string
): JournalQuestion[] {
  return JOURNAL_QUESTIONS.filter(
    (q) => q.subject === subject && q.category === category
  );
}

export function resolveJournalQuestion(id: string): JournalQuestion | undefined {
  const staticHit = JOURNAL_QUESTIONS.find((q) => q.id === id);
  if (staticHit) return staticHit;
  return resolveDynamicJournalQuestion(id);
}

export { CATEGORIES_BY_SUBJECT };
