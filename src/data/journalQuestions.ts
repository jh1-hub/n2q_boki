import {
  CATEGORIES_BY_SUBJECT,
  COMMERCIAL_CATEGORIES,
  INDUSTRIAL_CATEGORIES,
} from '../config/examConfig';
import type { JournalQuestion, SubjectType } from '../types';
import { resolveDynamicJournalQuestion } from './dynamicJournalTemplates';

/**
 * 日商簿記2級 仕訳問題レジストリ（段階2で商業簿記・工業簿記のオリジナル問題を追加）
 * 2027年4月適用 出題区分表（2級）準拠。手形は出題しない。リースは借手の使用権資産・リース負債で扱う。
 */
export const JOURNAL_QUESTIONS: JournalQuestion[] = [];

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
