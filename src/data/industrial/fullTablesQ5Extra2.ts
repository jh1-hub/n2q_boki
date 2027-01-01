import type { TableUnit } from '../../types';

/**
 * 工業簿記 Q5 大問 Extra 2（2問：Q5大問 6問 → 8問に拡充）
 * - q5-full-07: 直接原価計算のP/Lと固定費調整（12点）
 * - q5-full-08: 標準原価計算（パーシャル・プラン）と3分法差異分析（12点）
 * 2027年4月適用 出題区分表（2級）準拠。
 */
export const INDUSTRIAL_Q5_FULL_SETS_EXTRA2: TableUnit[] = [
  {
    id: 'q5-full-07',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q5',
    subject: '工業簿記',
    category: '直接原価計算',
    topic: '直接原価計算のP/Lと固定費調整',
    difficulty: 'standard',
    isFullSet: true,
    title: '第5問：直接原価計算のP/Lと固定費調整（12点）',
    prompt:
      '次の資料にもとづき、直接原価計算による損益計算書および全部原価計算の営業利益（A〜D）を入力しなさい。',
    notes: [
      '販売単価：4,000円/個、当期販売量：800個。',
      '期首製品在庫：100個、当期生産量：1,000個、期末製品在庫：300個（月初・月末仕掛品なし）。',
      '変動製造原価単価：1,800円/個、変動販売費単価：200円/個。',
      '固定製造原価（年間）：600,000円（前期も同水準で1個あたり600円）、固定販管費（年間）：500,000円。',
    ],
    columns: [
      { label: '項目', align: 'left' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      { cells: [{ text: '変動売上原価（直接）', bold: true }, { blankId: 'b1', align: 'right', bold: true }] },
      { cells: [{ text: '貢献利益', bold: true }, { blankId: 'b2', align: 'right', bold: true }] },
      { cells: [{ text: '直接原価計算の営業利益', bold: true }, { blankId: 'b3', align: 'right', bold: true }] },
      { cells: [{ text: '全部原価計算の営業利益（固定費調整後）', bold: true }, { blankId: 'b4', align: 'right', bold: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（変動売上原価）', prompt: '変動売上原価（円）', inputType: 'number', answer: 1440000, unit: '円', points: 3, explanation: '販売量800個 × 変動製造単価1,800円 ＝ 1,440,000円。' },
      { id: 'b2', label: 'B（貢献利益）', prompt: '貢献利益（円）', inputType: 'number', answer: 1600000, unit: '円', points: 3, explanation: '売上3,200,000 − 変動売上原価1,440,000 − 変動販売費(800×200＝160,000) ＝ 1,600,000円。' },
      { id: 'b3', label: 'C（直接営業利益）', prompt: '直接原価計算の営業利益（円）', inputType: 'number', answer: 500000, unit: '円', points: 3, explanation: '貢献利益1,600,000 − 固定製造600,000 − 固定販管500,000 ＝ 500,000円。' },
      { id: 'b4', label: 'D（全部営業利益）', prompt: '全部原価計算の営業利益（円）', inputType: 'number', answer: 620000, unit: '円', points: 3, explanation: '直接500,000 ＋ 期末固定費(300×600＝180,000) − 期首固定費(100×600＝60,000) ＝ 620,000円。' },
    ],
    summary: '貢献利益は売上高から変動売上原価と変動販売費の両方を差し引き、固定費調整では在庫中の固定製造原価だけを加減します。',
    explanationSteps: [
      '変動売上原価：800 × 1,800 ＝ 1,440,000円、変動販売費：800 × 200 ＝ 160,000円。',
      '貢献利益：3,200,000 − 1,440,000 − 160,000 ＝ 1,600,000円。',
      '直接営業利益：1,600,000 − 1,100,000 ＝ 500,000円。',
      '全部営業利益：500,000 ＋ (300−100) × 600 ＝ 620,000円。',
    ],
    totalPoints: 12,
  },
  {
    id: 'q5-full-08',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q5',
    subject: '工業簿記',
    category: '標準原価計算と差異分析',
    topic: '標準原価計算（3分法差異と完成品振替）',
    difficulty: 'advanced',
    isFullSet: true,
    title: '第5問：標準原価計算と3分法差異（12点）',
    prompt:
      '次の標準原価カードおよび実績データから、各金額（A〜D）を入力しなさい。差異は不利差異をマイナス（-）で入力すること。',
    notes: [
      '標準原価カード（製品1個あたり）：直接材料費 1,200円（2kg×600円）、直接労務費 1,500円（1.5時間×1,000円）、製造間接費 1,200円（1.5時間×800円＝変動300円＋固定500円）。',
      '月初・月末仕掛品なし。当月完成品数量：400個。',
      '基準操業度：650時間（固定費予算325,000円）。',
      '当月実績：直接材料費 実際消費820kg（実際単価610円/kg）、実際直接作業時間620時間、製造間接費実際発生額530,000円。',
    ],
    columns: [
      { label: '項目', align: 'left' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      { cells: [{ text: '直接材料費・価格差異', bold: true }, { blankId: 'b1', align: 'right', bold: true }] },
      { cells: [{ text: '製造間接費・予算差異', bold: true }, { blankId: 'b2', align: 'right', bold: true }] },
      { cells: [{ text: '製造間接費・能率差異（合計配賦率）', bold: true }, { blankId: 'b3', align: 'right', bold: true }] },
      { cells: [{ text: '製造間接費・操業度差異', bold: true }, { blankId: 'b4', align: 'right', bold: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（材料価格差異）', prompt: '材料価格差異（不利はマイナス、円）', inputType: 'number', answer: -8200, unit: '円', points: 3, explanation: '(標準600 − 実際610) × 実際820kg ＝ -8,200円。' },
      { id: 'b2', label: 'B（間接費予算差異）', prompt: '予算差異（不利はマイナス、円）', inputType: 'number', answer: -19000, unit: '円', points: 3, explanation: '予算許容額(300×620＋325,000＝511,000) − 実際530,000 ＝ -19,000円。' },
      { id: 'b3', label: 'C（間接費能率差異）', prompt: '能率差異（不利はマイナス、円）', inputType: 'number', answer: -16000, unit: '円', points: 3, explanation: '(標準600 − 実際620) × (300＋500) ＝ -16,000円。' },
      { id: 'b4', label: 'D（間接費操業度差異）', prompt: '操業度差異（不利はマイナス、円）', inputType: 'number', answer: -15000, unit: '円', points: 3, explanation: '(実際620 − 基準650) × 500 ＝ -15,000円。' },
    ],
    summary: '3分法の検算は「予算＋能率＋操業度 ＝ 標準間接費 − 実際間接費」で即座に確かめられます。',
    explanationSteps: [
      '標準直接作業時間：400個 × 1.5時間 ＝ 600時間（標準間接費480,000円）。',
      '材料価格差異：(600 − 610) × 820 ＝ -8,200円。',
      '間接費差異：予算-19,000 ＋ 能率-16,000 ＋ 操業度-15,000 ＝ -50,000円（480,000 − 530,000と一致）。',
    ],
    totalPoints: 12,
  },
];
