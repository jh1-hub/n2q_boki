import type { TableUnit } from '../../types';

/**
 * 工業簿記 ミニ表・計算問題 Q5（9問）
 * - 標準原価計算と差異分析（3問）
 * - 直接原価計算（3問）
 * - CVP分析（3問）
 * ※不利差異はマイナス（-）、有利差異はプラスで入力する旨を各問題で明記。
 */
export const INDUSTRIAL_Q5_MINI_TABLES: TableUnit[] = [
  // =========================================================================
  // 標準原価計算と差異分析（3問）
  // =========================================================================
  {
    id: 'in-std-m1',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q5',
    subject: '工業簿記',
    category: '標準原価計算と差異分析',
    topic: '直接材料費の差異分析（価格差異・数量差異）',
    difficulty: 'basic',
    isFullSet: false,
    title: '直接材料費の差異分析',
    prompt: '次の資料にもとづき、直接材料費の各差異（円）を入力しなさい。不利差異は先頭にマイナス（-）を付けること。',
    notes: [
      '標準消費量：製品1個あたり3kg、標準単価：500円／kg。',
      '当月生産量：200個（月初・月末仕掛品なし）。',
      '実際消費量：630kg、実際単価：520円／kg（実際消費額327,600円）。',
    ],
    columns: [
      { label: '差異項目', align: 'left' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      { cells: [{ text: '価格差異' }, { blankId: 'b1', align: 'right' }] },
      { cells: [{ text: '数量差異' }, { blankId: 'b2', align: 'right' }] },
      { highlight: 'total', cells: [{ text: '直接材料費差異（合計）', bold: true }, { blankId: 'b3', align: 'right', bold: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（価格差異）', prompt: '材料価格差異（不利はマイナス、円）', inputType: 'number', answer: -12600, unit: '円', points: 3, explanation: '(標準500 − 実際520) × 実際630kg ＝ -12,600円。' },
      { id: 'b2', label: 'B（数量差異）', prompt: '材料数量差異（不利はマイナス、円）', inputType: 'number', answer: -15000, unit: '円', points: 3, explanation: '(標準600kg − 実際630kg) × 標準500円 ＝ -15,000円。' },
      { id: 'b3', label: 'C（直接材料費差異合計）', prompt: '直接材料費差異の合計（不利はマイナス、円）', inputType: 'number', answer: -27600, unit: '円', points: 4, explanation: '-12,600 ＋ (-15,000) ＝ -27,600円（標準300,000 − 実際327,600）。' },
    ],
    summary: '価格差異は実際数量を基準に、数量差異は標準単価を基準に計算する。',
    explanationSteps: [
      '標準消費量：200個 × 3kg ＝ 600kg（標準原価 300,000円）。',
      '価格差異：(500 − 520) × 630 ＝ -12,600円（不利）。',
      '数量差異：(600 − 630) × 500 ＝ -15,000円（不利）。合計：-27,600円。',
    ],
    totalPoints: 10,
  },
  {
    id: 'in-std-m2',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q5',
    subject: '工業簿記',
    category: '標準原価計算と差異分析',
    topic: '直接労務費の差異分析（賃率差異・時間差異）',
    difficulty: 'standard',
    isFullSet: false,
    title: '直接労務費の差異分析',
    prompt: '次の資料にもとづき、直接労務費の各差異（円）を入力しなさい。不利差異はマイナス（-）、有利差異はプラスで入力すること。',
    notes: [
      '標準作業時間：製品1個あたり2時間、標準賃率：1,800円／時間。',
      '当月生産量：150個（月初・月末仕掛品なし）。',
      '実際作業時間：280時間、実際賃率：1,900円／時間（実際労務費532,000円）。',
    ],
    columns: [
      { label: '差異項目', align: 'left' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      { cells: [{ text: '賃率差異' }, { blankId: 'b1', align: 'right' }] },
      { cells: [{ text: '作業時間差異' }, { blankId: 'b2', align: 'right' }] },
      { highlight: 'total', cells: [{ text: '直接労務費差異（合計）', bold: true }, { blankId: 'b3', align: 'right', bold: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（賃率差異）', prompt: '賃率差異（不利はマイナス、円）', inputType: 'number', answer: -28000, unit: '円', points: 3, explanation: '(標準1,800 − 実際1,900) × 実際280時間 ＝ -28,000円（不利）。' },
      { id: 'b2', label: 'B（作業時間差異）', prompt: '作業時間差異（有利はプラス、円）', inputType: 'number', answer: 36000, unit: '円', points: 3, explanation: '(標準300時間 − 実際280時間) × 標準1,800円 ＝ ＋36,000円（有利）。' },
      { id: 'b3', label: 'C（直接労務費差異合計）', prompt: '直接労務費差異の合計（円）', inputType: 'number', answer: 8000, unit: '円', points: 4, explanation: '-28,000 ＋ 36,000 ＝ ＋8,000円（標準540,000 − 実際532,000）。' },
    ],
    summary: '不利差異と有利差異の符号を区別し、合算値が「標準−実際」と一致するか検算する。',
    explanationSteps: [
      '標準作業時間：150個 × 2時間 ＝ 300時間（標準原価540,000円）。',
      '賃率差異：(1,800 − 1,900) × 280 ＝ -28,000円（不利）。',
      '作業時間差異：(300 − 280) × 1,800 ＝ ＋36,000円（有利）。合計：＋8,000円。',
    ],
    totalPoints: 10,
  },
  {
    id: 'in-std-m3',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q5',
    subject: '工業簿記',
    category: '標準原価計算と差異分析',
    topic: '製造間接費の3分法（能率差異は変動＋固定）',
    difficulty: 'advanced',
    isFullSet: false,
    title: '製造間接費差異分析（3分法）',
    prompt: '公式法変動予算（能率差異は変動費・固定費ともに含む3分法）により計算し、空欄（A〜C）を入力しなさい。不利差異は先頭にマイナス（-）を付けること。',
    notes: [
      '変動費率：600円／時間、月間固定費予算：400,000円、月間基準操業度：500時間（固定費率800円／時間）。',
      '当月標準作業時間：450時間、実際作業時間：480時間、実際発生額：710,000円。',
    ],
    columns: [
      { label: '差異項目', align: 'left' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      { cells: [{ text: '予算差異' }, { blankId: 'b1', align: 'right' }] },
      { cells: [{ text: '能率差異（変動＋固定）' }, { blankId: 'b2', align: 'right' }] },
      { highlight: 'total', cells: [{ text: '操業度差異', bold: true }, { blankId: 'b3', align: 'right', bold: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（予算差異）', prompt: '予算差異（不利はマイナス、円）', inputType: 'number', answer: -22000, unit: '円', points: 4, explanation: '予算許容額(400,000＋480×600＝688,000) − 実際710,000 ＝ -22,000円。' },
      { id: 'b2', label: 'B（能率差異）', prompt: '能率差異（不利はマイナス、円）', inputType: 'number', answer: -42000, unit: '円', points: 3, explanation: '(標準450 − 実際480) × 標準配賦率(600＋800＝1,400) ＝ -42,000円。' },
      { id: 'b3', label: 'C（操業度差異）', prompt: '操業度差異（不利はマイナス、円）', inputType: 'number', answer: -16000, unit: '円', points: 3, explanation: '(実際480 − 基準500) × 固定費率800 ＝ -16,000円。' },
    ],
    summary: '3つの差異の合計は「標準配賦額 − 実際発生額」と一致する（-80,000円）。',
    explanationSteps: [
      '予算差異：(400,000＋480×600) − 710,000 ＝ -22,000円。',
      '能率差異：(450−480) × 1,400 ＝ -42,000円。',
      '操業度差異：(480−500) × 800 ＝ -16,000円。',
      '検算：標準配賦450×1,400＝630,000 − 実際710,000 ＝ -80,000円（合計一致）。',
    ],
    totalPoints: 10,
  },

  // =========================================================================
  // 直接原価計算（3問）
  // =========================================================================
  {
    id: 'in-dir-m1',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q5',
    subject: '工業簿記',
    category: '直接原価計算',
    topic: '直接原価計算の損益計算書（貢献利益）',
    difficulty: 'basic',
    isFullSet: false,
    title: '直接原価計算による損益計算書',
    prompt: '次の資料にもとづき、直接原価計算の損益計算書の空欄（A〜C）を入力しなさい。',
    notes: [
      '売上高：5,000,000円（1,000個 × 5,000円）。',
      '変動売上原価：2,400,000円、変動販売費：400,000円。',
      '固定製造原価：1,000,000円、固定販売費及び一般管理費：500,000円。',
    ],
    columns: [
      { label: '科目', align: 'left' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      { cells: [{ text: '売上高' }, { text: '5,000,000', align: 'right' }] },
      { cells: [{ text: '変動費合計（売上原価＋販売費）' }, { blankId: 'b1', align: 'right' }] },
      { highlight: 'subtotal', cells: [{ text: '貢献利益', bold: true }, { blankId: 'b2', align: 'right', bold: true }] },
      { cells: [{ text: '固定費合計（製造＋販管）' }, { text: '1,500,000', align: 'right' }] },
      { highlight: 'total', cells: [{ text: '営業利益', bold: true }, { blankId: 'b3', align: 'right', bold: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（変動費合計）', prompt: '変動費合計の金額（円）', inputType: 'number', answer: 2800000, unit: '円', points: 3, explanation: '変動売上原価2,400,000 ＋ 変動販売費400,000 ＝ 2,800,000円。' },
      { id: 'b2', label: 'B（貢献利益）', prompt: '貢献利益の金額（円）', inputType: 'number', answer: 2200000, unit: '円', points: 3, explanation: '5,000,000 − 2,800,000 ＝ 2,200,000円。' },
      { id: 'b3', label: 'C（営業利益）', prompt: '営業利益の金額（円）', inputType: 'number', answer: 700000, unit: '円', points: 4, explanation: '2,200,000 − 1,500,000 ＝ 700,000円。' },
    ],
    summary: '直接原価計算では変動費を売上から引いて貢献利益を出し、そこから固定費全額を引いて営業利益を求める。',
    explanationSteps: [
      '変動費合計 ＝ 2,400,000 ＋ 400,000 ＝ 2,800,000円。',
      '貢献利益 ＝ 5,000,000 − 2,800,000 ＝ 2,200,000円。',
      '営業利益 ＝ 2,200,000 − 1,500,000 ＝ 700,000円。',
    ],
    totalPoints: 10,
  },
  {
    id: 'in-dir-m2',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q5',
    subject: '工業簿記',
    category: '直接原価計算',
    topic: '直接原価計算と全部原価計算の利益比較',
    difficulty: 'standard',
    isFullSet: false,
    title: '直接原価計算 vs 全部原価計算の営業利益',
    prompt: '次の資料にもとづき、空欄（A〜C）にあてはまる金額（円）を入力しなさい。',
    notes: [
      '期首製品在庫：0個、当月生産量：1,000個、当月販売量：800個、月末製品在庫：200個。',
      '販売単価：2,000円／個、変動製造原価：800円／個、月間固定製造原価：400,000円（販管費は0円）。',
    ],
    columns: [
      { label: '項目', align: 'left' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      { cells: [{ text: '直接原価計算の営業利益' }, { blankId: 'b1', align: 'right' }] },
      { cells: [{ text: '月末製品に含まれる固定製造原価' }, { blankId: 'b2', align: 'right' }] },
      { highlight: 'total', cells: [{ text: '全部原価計算の営業利益', bold: true }, { blankId: 'b3', align: 'right', bold: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（直接原価計算の営業利益）', prompt: '直接原価計算の営業利益（円）', inputType: 'number', answer: 560000, unit: '円', points: 4, explanation: '貢献利益800×(2,000−800)＝960,000 − 固定製造原価400,000 ＝ 560,000円。' },
      { id: 'b2', label: 'B（月末製品の固定製造原価）', prompt: '月末製品在庫に繰り延べられる固定製造原価（円）', inputType: 'number', answer: 80000, unit: '円', points: 3, explanation: '400,000円 ÷ 1,000個 × 月末200個 ＝ 80,000円。' },
      { id: 'b3', label: 'C（全部原価計算の営業利益）', prompt: '全部原価計算の営業利益（円）', inputType: 'number', answer: 640000, unit: '円', points: 3, explanation: '560,000 ＋ 80,000 ＝ 640,000円（売上1,600,000 − 売上原価800×1,200）。' },
    ],
    summary: '期末在庫が増えると、全部原価計算の方が繰り延べられた固定製造原価の分だけ利益が大きくなる。',
    explanationSteps: [
      '直接原価計算の営業利益：800×1,200 − 400,000 ＝ 560,000円。',
      '月末在庫の固定製造原価：400円/個 × 200個 ＝ 80,000円。',
      '全部原価計算の営業利益：560,000 ＋ 80,000 ＝ 640,000円。',
    ],
    totalPoints: 10,
  },
  {
    id: 'in-dir-m3',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q5',
    subject: '工業簿記',
    category: '直接原価計算',
    topic: '固定費調整（全部→直接への変換）',
    difficulty: 'advanced',
    isFullSet: false,
    title: '固定費調整計算',
    prompt: '全部原価計算の営業利益から直接原価計算の営業利益を算出する固定費調整について、空欄（A〜C）を正の数（円）で入力しなさい。',
    notes: [
      '全部原価計算の営業利益：850,000円。',
      '期首製品在庫：100個（1個あたり固定製造原価500円）。',
      '期末製品在庫：250個（1個あたり固定製造原価500円）。',
    ],
    columns: [
      { label: '固定費調整項目', align: 'left' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      { cells: [{ text: '全部原価計算の営業利益' }, { text: '850,000', align: 'right' }] },
      { cells: [{ text: '（＋）期首製品中の固定製造原価' }, { blankId: 'b1', align: 'right' }] },
      { cells: [{ text: '（−）期末製品中の固定製造原価（正数入力）' }, { blankId: 'b2', align: 'right' }] },
      { highlight: 'total', cells: [{ text: '直接原価計算の営業利益', bold: true }, { blankId: 'b3', align: 'right', bold: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（期首製品固定費）', prompt: '期首製品中の固定製造原価（円）', inputType: 'number', answer: 50000, unit: '円', points: 3, explanation: '100個 × 500円 ＝ 50,000円（加算）。' },
      { id: 'b2', label: 'B（期末製品固定費）', prompt: '期末製品中の固定製造原価（円・正数）', inputType: 'number', answer: 125000, unit: '円', points: 3, explanation: '250個 × 500円 ＝ 125,000円（控除）。' },
      { id: 'b3', label: 'C（直接原価計算の営業利益）', prompt: '直接原価計算の営業利益（円）', inputType: 'number', answer: 775000, unit: '円', points: 4, explanation: '850,000 ＋ 50,000 − 125,000 ＝ 775,000円。' },
    ],
    summary: '固定費調整は「全部営業利益 ＋ 期首固定費 − 期末固定費 ＝ 直接営業利益」。',
    explanationSteps: [
      '期首固定費：100個 × 500円 ＝ 50,000円を加算。',
      '期末固定費：250個 × 500円 ＝ 125,000円を控除。',
      '直接原価計算の営業利益：850,000 ＋ 50,000 − 125,000 ＝ 775,000円。',
    ],
    totalPoints: 10,
  },

  // =========================================================================
  // CVP分析（3問）
  // =========================================================================
  {
    id: 'in-cvp-m1',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q5',
    subject: '工業簿記',
    category: 'CVP分析',
    topic: '損益分岐点販売量・売上高',
    difficulty: 'basic',
    isFullSet: false,
    title: '損益分岐点の計算',
    prompt: '次の資料にもとづき、空欄（A〜C）にあてはまる数値を入力しなさい。',
    notes: [
      '販売単価：2,000円／個、単位変動費：1,200円／個。',
      '月間固定費：1,600,000円。',
    ],
    columns: [
      { label: '分析項目', align: 'left' },
      { label: '数値', align: 'right' },
      { label: '単位', align: 'center' },
    ],
    rows: [
      { cells: [{ text: '貢献利益率' }, { blankId: 'b1', align: 'right' }, { text: '%', align: 'center', muted: true }] },
      { cells: [{ text: '損益分岐点販売量' }, { blankId: 'b2', align: 'right' }, { text: '個', align: 'center', muted: true }] },
      { highlight: 'total', cells: [{ text: '損益分岐点売上高', bold: true }, { blankId: 'b3', align: 'right', bold: true }, { text: '円', align: 'center', muted: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（貢献利益率）', prompt: '貢献利益率（%）', inputType: 'number', answer: 40, unit: '%', points: 3, explanation: '(2,000 − 1,200) ÷ 2,000 ＝ 0.40 ＝ 40%。' },
      { id: 'b2', label: 'B（損益分岐点販売量）', prompt: '損益分岐点販売量（個）', inputType: 'number', answer: 2000, unit: '個', points: 3, explanation: '固定費1,600,000 ÷ 単位貢献利益800 ＝ 2,000個。' },
      { id: 'b3', label: 'C（損益分岐点売上高）', prompt: '損益分岐点売上高（円）', inputType: 'number', answer: 4000000, unit: '円', points: 4, explanation: '1,600,000 ÷ 0.40 ＝ 4,000,000円（2,000個×2,000円）。' },
    ],
    summary: '損益分岐点販売量＝固定費÷単位貢献利益、損益分岐点売上高＝固定費÷貢献利益率。',
    explanationSteps: [
      '単位貢献利益：2,000 − 1,200 ＝ 800円/個（貢献利益率 40%）。',
      '損益分岐点販売量：1,600,000 ÷ 800 ＝ 2,000個。',
      '損益分岐点売上高：1,600,000 ÷ 0.40 ＝ 4,000,000円。',
    ],
    totalPoints: 10,
  },
  {
    id: 'in-cvp-m2',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q5',
    subject: '工業簿記',
    category: 'CVP分析',
    topic: '目標営業利益の達成売上高',
    difficulty: 'standard',
    isFullSet: false,
    title: '目標営業利益を達成する販売量・売上高',
    prompt: '次の資料にもとづき、目標営業利益1,000,000円を達成するための数値を空欄（A〜C）に入力しなさい。',
    notes: [
      '販売単価：5,000円／個、単位変動費：3,000円／個。',
      '固定費：2,400,000円、目標営業利益：1,000,000円。',
    ],
    columns: [
      { label: '分析項目', align: 'left' },
      { label: '数値', align: 'right' },
      { label: '単位', align: 'center' },
    ],
    rows: [
      { cells: [{ text: '必要な貢献利益総額' }, { blankId: 'b1', align: 'right' }, { text: '円', align: 'center', muted: true }] },
      { cells: [{ text: '目標販売量' }, { blankId: 'b2', align: 'right' }, { text: '個', align: 'center', muted: true }] },
      { highlight: 'total', cells: [{ text: '目標売上高', bold: true }, { blankId: 'b3', align: 'right', bold: true }, { text: '円', align: 'center', muted: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（必要貢献利益）', prompt: '必要な貢献利益総額（円）', inputType: 'number', answer: 3400000, unit: '円', points: 3, explanation: '固定費2,400,000 ＋ 目標営業利益1,000,000 ＝ 3,400,000円。' },
      { id: 'b2', label: 'B（目標販売量）', prompt: '目標販売量（個）', inputType: 'number', answer: 1700, unit: '個', points: 3, explanation: '3,400,000 ÷ (5,000 − 3,000) ＝ 1,700個。' },
      { id: 'b3', label: 'C（目標売上高）', prompt: '目標売上高（円）', inputType: 'number', answer: 8500000, unit: '円', points: 4, explanation: '1,700個 × 5,000円 ＝ 8,500,000円（3,400,000÷0.40）。' },
    ],
    summary: '目標利益達成時は「固定費 ＋ 目標営業利益」を単位貢献利益（または貢献利益率）で割る。',
    explanationSteps: [
      '必要貢献利益：2,400,000 ＋ 1,000,000 ＝ 3,400,000円。',
      '目標販売量：3,400,000 ÷ 2,000 ＝ 1,700個。',
      '目標売上高：1,700 × 5,000 ＝ 8,500,000円。',
    ],
    totalPoints: 10,
  },
  {
    id: 'in-cvp-m3',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q5',
    subject: '工業簿記',
    category: 'CVP分析',
    topic: '安全余裕率と営業利益の算定',
    difficulty: 'standard',
    isFullSet: false,
    title: '安全余裕額・安全余裕率・営業利益',
    prompt: '次の資料にもとづき、空欄（A〜C）にあてはまる数値を入力しなさい。',
    notes: [
      '予定売上高：10,000,000円、損益分岐点売上高：7,500,000円。',
      '貢献利益率：30%（固定費2,250,000円）。',
    ],
    columns: [
      { label: '分析項目', align: 'left' },
      { label: '数値', align: 'right' },
      { label: '単位', align: 'center' },
    ],
    rows: [
      { cells: [{ text: '安全余裕額' }, { blankId: 'b1', align: 'right' }, { text: '円', align: 'center', muted: true }] },
      { cells: [{ text: '安全余裕率' }, { blankId: 'b2', align: 'right' }, { text: '%', align: 'center', muted: true }] },
      { highlight: 'total', cells: [{ text: '予定営業利益', bold: true }, { blankId: 'b3', align: 'right', bold: true }, { text: '円', align: 'center', muted: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（安全余裕額）', prompt: '安全余裕額（円）', inputType: 'number', answer: 2500000, unit: '円', points: 3, explanation: '10,000,000 − 7,500,000 ＝ 2,500,000円。' },
      { id: 'b2', label: 'B（安全余裕率）', prompt: '安全余裕率（%）', inputType: 'number', answer: 25, unit: '%', points: 3, explanation: '2,500,000 ÷ 10,000,000 ＝ 0.25 ＝ 25%。' },
      { id: 'b3', label: 'C（予定営業利益）', prompt: '予定営業利益（円）', inputType: 'number', answer: 750000, unit: '円', points: 4, explanation: '安全余裕額2,500,000 × 貢献利益率30% ＝ 750,000円（10,000,000×30%−2,250,000）。' },
    ],
    summary: '営業利益は「安全余裕額 × 貢献利益率」でも簡単に検算できる。',
    explanationSteps: [
      '安全余裕額：10,000,000 − 7,500,000 ＝ 2,500,000円。',
      '安全余裕率：2,500,000 ÷ 10,000,000 ＝ 25%。',
      '予定営業利益：2,500,000 × 30% ＝ 750,000円。',
    ],
    totalPoints: 10,
  },
];
