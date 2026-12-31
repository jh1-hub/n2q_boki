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

/** 段階2・段階3で2級（商業・工業）の数値ランダム仕訳テンプレートを追加 */
export const DYNAMIC_JOURNAL_TEMPLATES: DynamicJournalTemplate[] = [];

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
