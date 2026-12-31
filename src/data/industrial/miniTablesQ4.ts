import type { TableUnit } from '../../types';

/**
 * 工業簿記 ミニ表・計算問題 Q4（9問）
 * - 製造原価報告書（3問）
 * - 部門別計算（3問）
 * - 単純総合原価計算（3問）
 * ※合計行・期末残高の引き算だけで答えが分からない設計。
 */
export const INDUSTRIAL_Q4_MINI_TABLES: TableUnit[] = [
  // =========================================================================
  // 製造原価報告書（3問）
  // =========================================================================
  {
    id: 'in-cogm-m1',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q4',
    subject: '工業簿記',
    category: '製造原価報告書',
    topic: '製造原価報告書（基本構成）',
    difficulty: 'basic',
    isFullSet: false,
    title: '製造原価報告書（当月総製造費用と製品製造原価）',
    prompt: '次の資料にもとづき、製造原価報告書の空欄（A〜C）にあてはまる金額（円）を入力しなさい。',
    notes: [
      '直接材料：期首棚卸高200,000円、当月仕入高1,000,000円、期末棚卸高150,000円。',
      '仕掛品：月初棚卸高300,000円、月末棚卸高400,000円。',
    ],
    columns: [
      { label: '項目', align: 'left' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      { cells: [{ text: '直接材料費（資料計算）' }, { blankId: 'b1', align: 'right' }] },
      { cells: [{ text: '直接労務費' }, { text: '800,000', align: 'right' }] },
      { cells: [{ text: '直接経費' }, { text: '150,000', align: 'right' }] },
      { cells: [{ text: '製造間接費' }, { text: '600,000', align: 'right' }] },
      { highlight: 'subtotal', cells: [{ text: '当月総製造費用', bold: true }, { blankId: 'b2', align: 'right', bold: true }] },
      { cells: [{ text: '月初仕掛品棚卸高' }, { text: '300,000', align: 'right' }] },
      { cells: [{ text: '月末仕掛品棚卸高（控除）' }, { text: '400,000', align: 'right' }] },
      { highlight: 'total', cells: [{ text: '当月製品製造原価', bold: true }, { blankId: 'b3', align: 'right', bold: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（直接材料費）', prompt: '直接材料費の金額（円）', inputType: 'number', answer: 1050000, unit: '円', points: 4, explanation: '200,000 ＋ 1,000,000 − 150,000 ＝ 1,050,000円。' },
      { id: 'b2', label: 'B（当月総製造費用）', prompt: '当月総製造費用の金額（円）', inputType: 'number', answer: 2600000, unit: '円', points: 3, explanation: '1,050,000 ＋ 800,000 ＋ 150,000 ＋ 600,000 ＝ 2,600,000円。' },
      { id: 'b3', label: 'C（当月製品製造原価）', prompt: '当月製品製造原価の金額（円）', inputType: 'number', answer: 2500000, unit: '円', points: 3, explanation: '2,600,000 ＋ 300,000 − 400,000 ＝ 2,500,000円。' },
    ],
    summary: '材料消費額から総製造費用を積み上げ、月初仕掛品を加え月末仕掛品を引いて製品製造原価を求める。',
    explanationSteps: [
      '直接材料費 ＝ 200,000 ＋ 1,000,000 − 150,000 ＝ 1,050,000円。',
      '当月総製造費用 ＝ 1,050,000 ＋ 800,000 ＋ 150,000 ＋ 600,000 ＝ 2,600,000円。',
      '当月製品製造原価 ＝ 2,600,000 ＋ 300,000 − 400,000 ＝ 2,500,000円。',
    ],
    totalPoints: 10,
  },
  {
    id: 'in-cogm-m2',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q4',
    subject: '工業簿記',
    category: '製造原価報告書',
    topic: '製造間接費の内訳集計を含む製造原価報告書',
    difficulty: 'standard',
    isFullSet: false,
    title: '製造原価報告書（製造間接費の集計）',
    prompt: '次の資料にもとづき、製造原価報告書の空欄（A〜C）にあてはまる金額（円）を入力しなさい。',
    notes: [
      '製造間接費の内訳：間接材料費120,000円、間接労務費180,000円、工場減価償却費250,000円、工場電力料150,000円。',
      '※本社の広告宣伝費200,000円および営業部給料400,000円は製造原価に含めない。',
    ],
    columns: [
      { label: '項目', align: 'left' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      { cells: [{ text: '直接材料費' }, { text: '1,200,000', align: 'right' }] },
      { cells: [{ text: '直接労務費' }, { text: '900,000', align: 'right' }] },
      { cells: [{ text: '製造間接費合計（資料計算）' }, { blankId: 'b1', align: 'right' }] },
      { highlight: 'subtotal', cells: [{ text: '当月総製造費用', bold: true }, { blankId: 'b2', align: 'right', bold: true }] },
      { cells: [{ text: '月初仕掛品棚卸高' }, { text: '500,000', align: 'right' }] },
      { cells: [{ text: '月末仕掛品棚卸高（控除）' }, { text: '350,000', align: 'right' }] },
      { highlight: 'total', cells: [{ text: '当月製品製造原価', bold: true }, { blankId: 'b3', align: 'right', bold: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（製造間接費合計）', prompt: '製造間接費合計の金額（円）', inputType: 'number', answer: 700000, unit: '円', points: 4, explanation: '120,000 ＋ 180,000 ＋ 250,000 ＋ 150,000 ＝ 700,000円（販管費は除外）。' },
      { id: 'b2', label: 'B（当月総製造費用）', prompt: '当月総製造費用の金額（円）', inputType: 'number', answer: 2800000, unit: '円', points: 3, explanation: '1,200,000 ＋ 900,000 ＋ 700,000 ＝ 2,800,000円。' },
      { id: 'b3', label: 'C（当月製品製造原価）', prompt: '当月製品製造原価の金額（円）', inputType: 'number', answer: 2950000, unit: '円', points: 3, explanation: '2,800,000 ＋ 500,000 − 350,000 ＝ 2,950,000円。' },
    ],
    summary: '販管費を除外して工場の製造間接費だけを集計し、仕掛品増減を調整して製品製造原価を出す。',
    explanationSteps: [
      '製造間接費 ＝ 120,000 ＋ 180,000 ＋ 250,000 ＋ 150,000 ＝ 700,000円。',
      '当月総製造費用 ＝ 1,200,000 ＋ 900,000 ＋ 700,000 ＝ 2,800,000円。',
      '当月製品製造原価 ＝ 2,800,000 ＋ 500,000 − 350,000 ＝ 2,950,000円。',
    ],
    totalPoints: 10,
  },
  {
    id: 'in-cogm-m3',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q4',
    subject: '工業簿記',
    category: '製造原価報告書',
    topic: '製品製造原価から売上原価（原価差異調整後）への連携',
    difficulty: 'advanced',
    isFullSet: false,
    title: '製造原価と売上原価（差異調整）の計算',
    prompt: '次の資料にもとづき、空欄（A〜C）にあてはまる金額（円）を入力しなさい。',
    notes: [
      '当月総製造費用（予定配賦額含む）：3,000,000円（直接材料1,400,000円・直接労務900,000円・製造間接費予定配賦700,000円）。',
      '仕掛品：月初400,000円、月末500,000円。製品：期首600,000円、期末450,000円。',
      '製造間接費配賦差異：不利差異（借方差異）50,000円を全額売上原価へ賦課する。',
    ],
    columns: [
      { label: '項目', align: 'left' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      { cells: [{ text: '当月製品製造原価' }, { blankId: 'b1', align: 'right' }] },
      { cells: [{ text: '売上原価（原価差異調整前）' }, { blankId: 'b2', align: 'right' }] },
      { cells: [{ text: '製造間接費配賦差異（不利差異加算）' }, { text: '50,000', align: 'right' }] },
      { highlight: 'total', cells: [{ text: '売上原価（原価差異調整後）', bold: true }, { blankId: 'b3', align: 'right', bold: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（当月製品製造原価）', prompt: '当月製品製造原価（円）', inputType: 'number', answer: 2900000, unit: '円', points: 4, explanation: '3,000,000 ＋ 400,000 − 500,000 ＝ 2,900,000円。' },
      { id: 'b2', label: 'B（売上原価・調整前）', prompt: '原価差異調整前の売上原価（円）', inputType: 'number', answer: 3050000, unit: '円', points: 3, explanation: '期首製品600,000 ＋ 当月製品製造原価2,900,000 − 期末製品450,000 ＝ 3,050,000円。' },
      { id: 'b3', label: 'C（売上原価・調整後）', prompt: '原価差異調整後の売上原価（円）', inputType: 'number', answer: 3100000, unit: '円', points: 3, explanation: '不利差異は原価不足なので加算：3,050,000 ＋ 50,000 ＝ 3,100,000円。' },
    ],
    summary: '不利差異（借方残高）は売上原価に加算し、有利差異（貸方残高）は売上原価から控除する。',
    explanationSteps: [
      '当月製品製造原価 ＝ 3,000,000 ＋ 400,000 − 500,000 ＝ 2,900,000円。',
      '調整前売上原価 ＝ 600,000 ＋ 2,900,000 − 450,000 ＝ 3,050,000円。',
      '調整後売上原価 ＝ 3,050,000 ＋ 不利差異50,000 ＝ 3,100,000円。',
    ],
    totalPoints: 10,
  },

  // =========================================================================
  // 部門別計算（3問）
  // =========================================================================
  {
    id: 'in-dept-m1',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q4',
    subject: '工業簿記',
    category: '部門別計算',
    topic: '補助部門費の配賦（直接配賦法）',
    difficulty: 'basic',
    isFullSet: false,
    title: '部門費配賦表（直接配賦法）',
    prompt: '直接配賦法により補助部門費（動力・修繕）を製造部門（切削・組立）へ配賦し、空欄（A〜C）を入力しなさい。',
    notes: [
      '部門費配賦前：切削200,000円、組立150,000円、動力120,000円、修繕80,000円。',
      '動力部門費の配賦基準（電力消費量）：切削600kWh、組立400kWh。',
      '修繕部門費の配賦基準（修繕作業時間）：切削150時間、組立250時間。',
    ],
    columns: [
      { label: '項目', align: 'left' },
      { label: '切削部門', align: 'right' },
      { label: '組立部門', align: 'right' },
    ],
    rows: [
      { cells: [{ text: '配賦前部門費' }, { text: '200,000', align: 'right' }, { text: '150,000', align: 'right' }] },
      { cells: [{ text: '動力部門費配賦額' }, { blankId: 'b1', align: 'right' }, { text: '48,000', align: 'right' }] },
      { cells: [{ text: '修繕部門費配賦額' }, { text: '30,000', align: 'right' }, { text: '50,000', align: 'right' }] },
      { highlight: 'total', cells: [{ text: '製造部門費合計', bold: true }, { blankId: 'b2', align: 'right', bold: true }, { blankId: 'b3', align: 'right', bold: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（切削部門への動力費）', prompt: '切削部門へ配賦する動力部門費（円）', inputType: 'number', answer: 72000, unit: '円', points: 4, explanation: '120,000 × 600 ÷ (600＋400) ＝ 72,000円。' },
      { id: 'b2', label: 'B（切削部門費合計）', prompt: '補助部門費配賦後の切削部門費合計（円）', inputType: 'number', answer: 302000, unit: '円', points: 3, explanation: '200,000 ＋ 72,000 ＋ 30,000 ＝ 302,000円。' },
      { id: 'b3', label: 'C（組立部門費合計）', prompt: '補助部門費配賦後の組立部門費合計（円）', inputType: 'number', answer: 248000, unit: '円', points: 3, explanation: '150,000 ＋ 48,000 ＋ 50,000 ＝ 248,000円。' },
    ],
    summary: '直接配賦法では製造部門間の基準比率のみを用いて補助部門費を全額配賦する。',
    explanationSteps: [
      '動力費：120,000円を 600：400（3:2）で配賦 → 切削72,000円、組立48,000円。',
      '修繕費：80,000円を 150：250（3:5）で配賦 → 切削30,000円、組立50,000円。',
      '合計：切削302,000円、組立248,000円（総計550,000円で配賦前総額と一致）。',
    ],
    totalPoints: 10,
  },
  {
    id: 'in-dept-m2',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q4',
    subject: '工業簿記',
    category: '部門別計算',
    topic: '補助部門費の配賦（相互配賦法・簡便法）',
    difficulty: 'advanced',
    isFullSet: false,
    title: '部門費配賦表（相互配賦法・簡便法）',
    prompt: '相互配賦法（簡便法：第1次配賦で他補助部門にも配賦し、第2次配賦は直接配賦法）により計算し、空欄（A〜C）を入力しなさい。',
    notes: [
      '配賦前部門費：切削200,000円、組立150,000円、動力120,000円、修繕90,000円。',
      '動力部門費の配賦割合：切削50%、組立25%、修繕25%。',
      '修繕部門費の配賦割合：切削40%、組立40%、動力20%。',
    ],
    columns: [
      { label: '項目', align: 'left' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      { cells: [{ text: '第2次配賦対象：動力部門費（修繕からの受入額）' }, { blankId: 'b1', align: 'right' }] },
      { cells: [{ text: '第2次配賦：動力部門費 → 切削部門への配賦額' }, { text: '12,000', align: 'right' }] },
      { cells: [{ text: '最終集計：切削部門費合計' }, { blankId: 'b2', align: 'right' }] },
      { highlight: 'total', cells: [{ text: '最終集計：組立部門費合計', bold: true }, { blankId: 'b3', align: 'right', bold: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（第2次配賦対象の動力部門費）', prompt: '修繕部門から動力部門へ第1次配賦された金額（円）', inputType: 'number', answer: 18000, unit: '円', points: 3, explanation: '修繕部門費90,000円 × 20% ＝ 18,000円。' },
      { id: 'b2', label: 'B（切削部門費合計）', prompt: '第2次配賦後の切削部門費合計（円）', inputType: 'number', answer: 323000, unit: '円', points: 4, explanation: '200,000 ＋ 60,000(動1次) ＋ 36,000(修1次) ＋ 12,000(動2次) ＋ 15,000(修2次) ＝ 323,000円。' },
      { id: 'b3', label: 'C（組立部門費合計）', prompt: '第2次配賦後の組立部門費合計（円）', inputType: 'number', answer: 237000, unit: '円', points: 3, explanation: '150,000 ＋ 30,000(動1次) ＋ 36,000(修1次) ＋ 6,000(動2次) ＋ 15,000(修2次) ＝ 237,000円。' },
    ],
    summary: '相互配賦法（簡便法）では補助部門間の用役授受を第1次配賦で反映し、残額を第2次配賦で製造部門へ振り分ける。',
    explanationSteps: [
      '第1次配賦：動力120,000→切削60,000・組立30,000・修繕30,000 ／ 修繕90,000→切削36,000・組立36,000・動力18,000。',
      '第2次配賦（動力18,000を50:25＝2:1）：切削12,000・組立6,000。',
      '第2次配賦（修繕30,000を40:40＝1:1）：切削15,000・組立15,000。',
      '合計：切削323,000円、組立237,000円（総計560,000円で配賦前合計と一致）。',
    ],
    totalPoints: 10,
  },
  {
    id: 'in-dept-m3',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q4',
    subject: '工業簿記',
    category: '部門別計算',
    topic: '製造部門費の予算差異・操業度差異（公式法変動予算）',
    difficulty: 'standard',
    isFullSet: false,
    title: '切削部門費の差異分析',
    prompt: '公式法変動予算により切削部門費の差異を計算し、空欄（A〜C）を入力しなさい。不利差異は先頭にマイナス（-）を付けること。',
    notes: [
      '切削部門の月間固定費予算：100,000円、変動費率：1,000円／時間、月間基準操業度：100時間（固定費率1,000円／時間）。',
      '当月の実際直接作業時間：90時間、実際部門費発生額：205,000円。',
    ],
    columns: [
      { label: '分析項目', align: 'left' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      { cells: [{ text: '予定配賦額' }, { blankId: 'b1', align: 'right' }] },
      { cells: [{ text: '予算差異（不利はマイナス）' }, { blankId: 'b2', align: 'right' }] },
      { highlight: 'total', cells: [{ text: '操業度差異（不利はマイナス）', bold: true }, { blankId: 'b3', align: 'right', bold: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（予定配賦額）', prompt: '切削部門費の予定配賦額（円）', inputType: 'number', answer: 180000, unit: '円', points: 4, explanation: '予定配賦率（変動1,000＋固定1,000＝2,000円）× 実際90時間 ＝ 180,000円。' },
      { id: 'b2', label: 'B（予算差異）', prompt: '予算差異（不利はマイナス、円）', inputType: 'number', answer: -15000, unit: '円', points: 3, explanation: '予算許容額（100,000＋90×1,000＝190,000）− 実際205,000 ＝ -15,000円。' },
      { id: 'b3', label: 'C（操業度差異）', prompt: '操業度差異（不利はマイナス、円）', inputType: 'number', answer: -10000, unit: '円', points: 3, explanation: '(実際90時間 − 基準100時間) × 固定費率1,000円 ＝ -10,000円。' },
    ],
    summary: '公式法変動予算では「予算許容額−実際発生額」が予算差異、「(実際−基準)×固定費率」が操業度差異。',
    explanationSteps: [
      '予定配賦率：変動費率1,000 ＋ 固定費率（100,000÷100＝1,000）＝ 2,000円/時間。',
      '予定配賦額：2,000 × 90 ＝ 180,000円。',
      '予算差異：190,000 − 205,000 ＝ -15,000円（不利）。操業度差異：(90−100)×1,000 ＝ -10,000円（不利）。',
    ],
    totalPoints: 10,
  },

  // =========================================================================
  // 単純総合原価計算（3問）
  // =========================================================================
  {
    id: 'in-proc-m1',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q4',
    subject: '工業簿記',
    category: '単純総合原価計算',
    topic: '単純総合原価計算（平均法）',
    difficulty: 'basic',
    isFullSet: false,
    title: '月末仕掛品・完成品原価（平均法）',
    prompt: '平均法（材料は工程始点投入）により計算し、空欄（A〜C）を入力しなさい。',
    notes: [
      '月初仕掛品：200個（進捗度50%）、直接材料費180,000円、加工費80,000円。',
      '当月投入：800個、直接材料費620,000円、加工費820,000円。',
      '当月完成品：800個、月末仕掛品：200個（進捗度50%）。',
    ],
    columns: [
      { label: '項目', align: 'left' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      { cells: [{ text: '月末仕掛品・直接材料費' }, { blankId: 'b1', align: 'right' }] },
      { cells: [{ text: '月末仕掛品・加工費' }, { blankId: 'b2', align: 'right' }] },
      { highlight: 'total', cells: [{ text: '完成品総合原価', bold: true }, { blankId: 'b3', align: 'right', bold: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（月末仕掛品・材料費）', prompt: '月末仕掛品の直接材料費（円）', inputType: 'number', answer: 160000, unit: '円', points: 3, explanation: '(180,000＋620,000)÷(800＋200)＝800円/個 × 200個 ＝ 160,000円。' },
      { id: 'b2', label: 'B（月末仕掛品・加工費）', prompt: '月末仕掛品の加工費（円）', inputType: 'number', answer: 100000, unit: '円', points: 3, explanation: '加工費換算量 800＋100＝900個。(80,000＋820,000)÷900＝1,000円/個 × 100個 ＝ 100,000円。' },
      { id: 'b3', label: 'C（完成品総合原価）', prompt: '完成品総合原価（円）', inputType: 'number', answer: 1440000, unit: '円', points: 4, explanation: '材料 800×800＝640,000 ＋ 加工 800×1,000＝800,000 ＝ 1,440,000円。' },
    ],
    summary: '平均法では月初と当月を合算した総原価を、完成品＋月末仕掛品の換算量で割る。',
    explanationSteps: [
      '直接材料費単価：800,000 ÷ 1,000個 ＝ 800円/個（月末160,000円・完成640,000円）。',
      '加工費単価：900,000 ÷ 900個 ＝ 1,000円/個（月末100,000円・完成800,000円）。',
      '完成品総合原価：640,000 ＋ 800,000 ＝ 1,440,000円。',
    ],
    totalPoints: 10,
  },
  {
    id: 'in-proc-m2',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q4',
    subject: '工業簿記',
    category: '単純総合原価計算',
    topic: '単純総合原価計算（先入先出法）',
    difficulty: 'standard',
    isFullSet: false,
    title: '月末仕掛品・完成品原価（先入先出法）',
    prompt: '先入先出法（材料は工程始点投入）により計算し、空欄（A〜C）を入力しなさい。',
    notes: [
      '月初仕掛品：200個（進捗度50%）、直接材料費200,000円、加工費100,000円。',
      '当月投入：600個、直接材料費540,000円、加工費540,000円。',
      '当月完成品：600個、月末仕掛品：200個（進捗度50%）。',
    ],
    columns: [
      { label: '項目', align: 'left' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      { cells: [{ text: '月末仕掛品・直接材料費' }, { blankId: 'b1', align: 'right' }] },
      { cells: [{ text: '月末仕掛品・加工費' }, { blankId: 'b2', align: 'right' }] },
      { highlight: 'total', cells: [{ text: '完成品総合原価', bold: true }, { blankId: 'b3', align: 'right', bold: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（月末仕掛品・材料費）', prompt: '月末仕掛品の直接材料費（円）', inputType: 'number', answer: 180000, unit: '円', points: 3, explanation: '当月単価 540,000÷600＝900円/個 × 月末200個 ＝ 180,000円。' },
      { id: 'b2', label: 'B（月末仕掛品・加工費）', prompt: '月末仕掛品の加工費（円）', inputType: 'number', answer: 90000, unit: '円', points: 3, explanation: '当月投入換算量 600＋100−100＝600個。単価 540,000÷600＝900円/個 × 月末100個 ＝ 90,000円。' },
      { id: 'b3', label: 'C（完成品総合原価）', prompt: '完成品総合原価（円）', inputType: 'number', answer: 1110000, unit: '円', points: 4, explanation: '総原価（300,000＋1,080,000＝1,380,000）− 月末（180,000＋90,000＝270,000）＝ 1,110,000円。' },
    ],
    summary: '先入先出法では「当月投入原価 ÷ 当月投入換算量」で単価を求め、月末仕掛品を先に確定させる。',
    explanationSteps: [
      '直接材料費：当月単価900円/個 → 月末180,000円。',
      '加工費：当月投入換算量600個、単価900円/個 → 月末90,000円。',
      '完成品総合原価：総原価1,380,000 − 月末合計270,000 ＝ 1,110,000円。',
    ],
    totalPoints: 10,
  },
  {
    id: 'in-proc-m3',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q4',
    subject: '工業簿記',
    category: '単純総合原価計算',
    topic: '進捗度75%の換算量と完成品単位原価',
    difficulty: 'standard',
    isFullSet: false,
    title: '完成品換算量と単位原価（平均法）',
    prompt: '平均法（材料は工程始点投入・月初仕掛品なし）により計算し、空欄（A〜C）を入力しなさい。',
    notes: [
      '月初仕掛品：0個。当月投入：1,000個（直接材料費600,000円、加工費760,000円）。',
      '当月完成品：800個、月末仕掛品：200個（進捗度75%）。',
    ],
    columns: [
      { label: '項目', align: 'left' },
      { label: '数値', align: 'right' },
      { label: '単位', align: 'center' },
    ],
    rows: [
      { cells: [{ text: '加工費の総完成品換算量（完成＋月末換算）' }, { blankId: 'b1', align: 'right' }, { text: '個', align: 'center', muted: true }] },
      { cells: [{ text: '月末仕掛品原価合計' }, { blankId: 'b2', align: 'right' }, { text: '円', align: 'center', muted: true }] },
      { highlight: 'total', cells: [{ text: '完成品1個あたり単位原価', bold: true }, { blankId: 'b3', align: 'right', bold: true }, { text: '円', align: 'center', muted: true }] },
    ],
    blanks: [
      { id: 'b1', label: 'A（加工費の総完成品換算量）', prompt: '加工費の総完成品換算量（個）', inputType: 'number', answer: 950, unit: '個', points: 3, explanation: '完成品800個 ＋ 月末（200個×75%＝150個）＝ 950個。' },
      { id: 'b2', label: 'B（月末仕掛品原価合計）', prompt: '月末仕掛品原価合計（円）', inputType: 'number', answer: 240000, unit: '円', points: 3, explanation: '材料（600円×200＝120,000）＋ 加工費（800円×150＝120,000）＝ 240,000円。' },
      { id: 'b3', label: 'C（完成品単位原価）', prompt: '完成品1個あたりの単位原価（円）', inputType: 'number', answer: 1400, unit: '円', points: 4, explanation: '材料単価600円 ＋ 加工費単価800円 ＝ 1,400円（完成品総額1,120,000÷800個）。' },
    ],
    summary: '進捗度を掛けた完成品換算量で加工費を割り、材料単価と加工費単価を足して単位原価を求める。',
    explanationSteps: [
      '材料単価：600,000 ÷ 1,000 ＝ 600円/個。',
      '加工費総換算量：800 ＋ 200×0.75 ＝ 950個 → 単価：760,000 ÷ 950 ＝ 800円/個。',
      '月末仕掛品合計：120,000 ＋ 120,000 ＝ 240,000円。完成品単位原価：600 ＋ 800 ＝ 1,400円。',
    ],
    totalPoints: 10,
  },
];
