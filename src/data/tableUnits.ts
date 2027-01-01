import type { SectionType, SubjectType, TableUnit } from '../types';
import {
  COMMERCIAL_Q2_FULL_SETS,
  COMMERCIAL_Q3_FULL_SETS,
} from './commercial/fullTables';
import {
  COMMERCIAL_Q2_FULL_SETS_EXTRA,
  COMMERCIAL_Q3_FULL_SETS_EXTRA,
} from './commercial/fullTablesExtra';
import { COMMERCIAL_Q2_FULL_SETS_EXTRA2 } from './commercial/fullTablesQ2Extra2';
import { COMMERCIAL_Q3_FULL_SETS_EXTRA2 } from './commercial/fullTablesQ3Extra2';
import {
  COMMERCIAL_Q2_MINI_TABLES,
  COMMERCIAL_Q3_MINI_TABLES,
} from './commercial/miniTables';
import {
  COMMERCIAL_Q2_MINI_TABLES_EXTRA,
  COMMERCIAL_Q3_MINI_TABLES_EXTRA,
} from './commercial/miniTablesExtra';
import { COMMERCIAL_Q2_MINI_TABLES_EXTRA2 } from './commercial/miniTablesExtra2';
import { COMMERCIAL_Q3_MINI_TABLES_EXTRA2 } from './commercial/miniTablesQ3Extra2';
import {
  INDUSTRIAL_Q4_FULL_SETS,
  INDUSTRIAL_Q5_FULL_SETS,
} from './industrial/fullTables';
import {
  INDUSTRIAL_Q4_FULL_SETS_EXTRA,
  INDUSTRIAL_Q5_FULL_SETS_EXTRA,
} from './industrial/fullTablesExtra';
import { INDUSTRIAL_Q5_FULL_SETS_EXTRA2 } from './industrial/fullTablesQ5Extra2';
import { INDUSTRIAL_Q4_MINI_TABLES } from './industrial/miniTablesQ4';
import { INDUSTRIAL_Q4_MINI_TABLES_EXTRA2 } from './industrial/miniTablesExtra2';
import { INDUSTRIAL_Q5_MINI_TABLES } from './industrial/miniTablesQ5';
import { INDUSTRIAL_Q5_MINI_TABLES_EXTRA2 } from './industrial/miniTablesQ5Extra2';
import { resolveDynamicTableUnit } from './dynamicTableTemplates';

/**
 * 日商簿記2級 表・計算問題レジストリ（ミニ60問 ＋ 本番大問30問 ＝ 計90問）
 * q2: 商業の個別論点（20点）
 * q3: 決算（20点）
 * q4: 工業の原価計算表（16点）
 * q5: 標準・直接原価計算など（12点）
 */
export const Q2_FULL_SETS: TableUnit[] = [
  ...COMMERCIAL_Q2_FULL_SETS,
  ...COMMERCIAL_Q2_FULL_SETS_EXTRA,
  ...COMMERCIAL_Q2_FULL_SETS_EXTRA2,
];
export const Q3_FULL_SETS: TableUnit[] = [
  ...COMMERCIAL_Q3_FULL_SETS,
  ...COMMERCIAL_Q3_FULL_SETS_EXTRA,
  ...COMMERCIAL_Q3_FULL_SETS_EXTRA2,
];
export const Q4_FULL_SETS: TableUnit[] = [
  ...INDUSTRIAL_Q4_FULL_SETS,
  ...INDUSTRIAL_Q4_FULL_SETS_EXTRA,
];
export const Q5_FULL_SETS: TableUnit[] = [
  ...INDUSTRIAL_Q5_FULL_SETS,
  ...INDUSTRIAL_Q5_FULL_SETS_EXTRA,
  ...INDUSTRIAL_Q5_FULL_SETS_EXTRA2,
];

export const Q2_MINI_QUESTIONS: TableUnit[] = [
  ...COMMERCIAL_Q2_MINI_TABLES,
  ...COMMERCIAL_Q2_MINI_TABLES_EXTRA,
  ...COMMERCIAL_Q2_MINI_TABLES_EXTRA2,
];
export const Q3_MINI_QUESTIONS: TableUnit[] = [
  ...COMMERCIAL_Q3_MINI_TABLES,
  ...COMMERCIAL_Q3_MINI_TABLES_EXTRA,
  ...COMMERCIAL_Q3_MINI_TABLES_EXTRA2,
];
export const Q4_MINI_QUESTIONS: TableUnit[] = [
  ...INDUSTRIAL_Q4_MINI_TABLES,
  ...INDUSTRIAL_Q4_MINI_TABLES_EXTRA2,
];
export const Q5_MINI_QUESTIONS: TableUnit[] = [
  ...INDUSTRIAL_Q5_MINI_TABLES,
  ...INDUSTRIAL_Q5_MINI_TABLES_EXTRA2,
];

export const ALL_TABLE_UNITS: TableUnit[] = [
  ...Q2_FULL_SETS,
  ...Q3_FULL_SETS,
  ...Q4_FULL_SETS,
  ...Q5_FULL_SETS,
  ...Q2_MINI_QUESTIONS,
  ...Q3_MINI_QUESTIONS,
  ...Q4_MINI_QUESTIONS,
  ...Q5_MINI_QUESTIONS,
];

export function getTableFullSetsBySection(
  section: 'q2' | 'q3' | 'q4' | 'q5'
): TableUnit[] {
  if (section === 'q2') return Q2_FULL_SETS;
  if (section === 'q3') return Q3_FULL_SETS;
  if (section === 'q4') return Q4_FULL_SETS;
  return Q5_FULL_SETS;
}

export function getTablesBySubject(subject: SubjectType): TableUnit[] {
  return ALL_TABLE_UNITS.filter((u) => u.subject === subject);
}

export function getTablesByCategory(
  subject: SubjectType,
  category: string
): TableUnit[] {
  return ALL_TABLE_UNITS.filter(
    (u) => u.subject === subject && u.category === category
  );
}

export function getTablesBySection(section: SectionType): TableUnit[] {
  return ALL_TABLE_UNITS.filter((u) => u.section === section);
}

export function resolveTableUnit(id: string): TableUnit | undefined {
  const staticHit = ALL_TABLE_UNITS.find((u) => u.id === id);
  if (staticHit) return staticHit;
  return resolveDynamicTableUnit(id);
}
