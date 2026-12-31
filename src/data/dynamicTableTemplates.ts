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

/** 段階4で工業簿記の計算問題など、数値を自動変更する表テンプレートを追加 */
export const DYNAMIC_TABLE_TEMPLATES: DynamicTableTemplate[] = [];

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
