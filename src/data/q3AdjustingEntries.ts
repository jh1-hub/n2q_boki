import type { AdjustingEntry } from '../types';

/** 決算整理仕訳リスト（段階4で各q3セットに対応して登録） */
export const Q3_ADJUSTING_ENTRIES: Record<string, AdjustingEntry[]> = {};

export function getAdjustingEntries(unitId: string): AdjustingEntry[] | undefined {
  return Q3_ADJUSTING_ENTRIES[unitId];
}
