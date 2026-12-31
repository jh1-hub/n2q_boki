import type { TableUnit } from '../../types';

/**
 * 工業簿記 本番形式の大問（FULL_SETS：段階4）
 * - Q4（第4問・計算表：16点 × 2セット）：単純総合原価計算（仕損あり）／部門別計算（直接配賦法＋予定配賦）
 *   ※第4問は工業仕訳3問（12点）＋原価計算表（16点）＝計28点
 * - Q5（第5問：12点 × 2セット）：標準原価計算（三分法）／直接原価計算・固定費調整・CVP分析
 * 2027年4月適用 出題区分表（2級）準拠。
 */
export const INDUSTRIAL_Q4_FULL_SETS: TableUnit[] = [
  {
    id: 'q4-full-01',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q4',
    subject: '工業簿記',
    category: '単純総合原価計算',
    topic: '単純総合原価計算（平均法・終点仕損・度外視法）',
    difficulty: 'standard',
    isFullSet: true,
    title: '第4問（計算）：単純総合原価計算（16点）',
    prompt:
      '平均法・度外視法により、次の生産データと原価データから月末仕掛品原価および完成品原価（A〜D）を求めなさい。直接材料はすべて始点で投入し、正常仕損は終点で発生（処分価値なし・完成品のみ負担）するものとする。',
    notes: [
      '生産データ：月初仕掛品200個（加工進捗度50%）／当月投入1,000個／正常仕損100個（終点発生）／月末仕掛品300個（加工進捗度40%）／完成品800個。',
      '月初仕掛品原価：直接材料費160,000円、加工費210,000円。',
      '当月製造費用：直接材料費1,040,000円、加工費1,830,000円。',
    ],
    columns: [
      { label: '原価項目', align: 'left' },
      { label: '計算方法', align: 'left' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      {
        cells: [
          { text: '月末仕掛品原価（合計）', bold: true },
          { text: '直接材料費＋加工費', muted: true },
          { blankId: 'b1', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '完成品直接材料費（仕損費負担後）', bold: true },
          { text: '平均法・度外視法', muted: true },
          { blankId: 'b2', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '完成品加工費（仕損費負担後）', bold: true },
          { text: '平均法・度外視法', muted: true },
          { blankId: 'b3', align: 'right', bold: true },
        ],
      },
      {
        highlight: 'total',
        cells: [
          { text: '完成品単位原価', bold: true },
          { text: '1個あたり（円/個）', muted: true },
          { blankId: 'b4', align: 'right', bold: true },
        ],
      },
    ],
    blanks: [
      {
        id: 'b1',
        label: 'A（月末仕掛品原価合計）',
        prompt: '月末仕掛品原価の合計（円）',
        inputType: 'number',
        answer: 540000,
        unit: '円',
        points: 4,
        explanation: '材料費300×1,000＝300,000 ＋ 加工費(300×40%＝120)×2,000＝240,000 ＝ 540,000円。',
      },
      {
        id: 'b2',
        label: 'B（完成品直接材料費）',
        prompt: '完成品の直接材料費（仕損負担後・円）',
        inputType: 'number',
        answer: 900000,
        unit: '円',
        points: 4,
        explanation: '平均単価1,200,000÷1,200＝1,000円/個。度外視法で仕損100個を完成品が負担：(800＋100)×1,000＝900,000円。',
      },
      {
        id: 'b3',
        label: 'C（完成品加工費）',
        prompt: '完成品の加工費（仕損負担後・円）',
        inputType: 'number',
        answer: 1800000,
        unit: '円',
        points: 4,
        explanation: '換算量＝完成800＋仕損100＋月末120＝1,020個。単価2,040,000÷1,020＝2,000円/個。(800＋100)×2,000＝1,800,000円。',
      },
      {
        id: 'b4',
        label: 'D（完成品単位原価）',
        prompt: '完成品1個あたりの原価（円/個）',
        inputType: 'number',
        answer: 3375,
        unit: '円',
        points: 4,
        explanation: '（900,000 ＋ 1,800,000）÷ 完成品800個 ＝ 2,700,000 ÷ 800 ＝ 3,375円/個。',
      },
    ],
    summary:
      '仕損が終点で発生する場合は月末仕掛品が通過していないため、完成品のみが正常仕損費を負担します。',
    explanationSteps: [
      '直接材料費：合計1,200,000円 ÷ 1,200個 ＝ 1,000円/個。月末300,000円、完成品（仕損込900個）900,000円。',
      '加工費：合計2,040,000円 ÷ 換算量1,020個（800＋100＋120）＝ 2,000円/個。月末240,000円、完成品（仕損込900個）1,800,000円。',
      '月末仕掛品原価合計：300,000 ＋ 240,000 ＝ 540,000円。',
      '完成品単位原価：（900,000＋1,800,000）÷ 800個 ＝ 3,375円/個。',
    ],
    totalPoints: 16,
  },
  {
    id: 'q4-full-02',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q4',
    subject: '工業簿記',
    category: '部門別計算',
    topic: '部門費二次集計（直接配賦法）と予定配賦差異',
    difficulty: 'standard',
    isFullSet: true,
    title: '第4問（計算）：部門別計算と配賦差異（16点）',
    prompt:
      '次の部門費一次集計額と用役提供データにもとづき、直接配賦法による製造部門費合計および第1製造部門の予定配賦・配賦差異（A〜D）を求めなさい。不利差異は先頭に「-」を付けること。',
    notes: [
      '部門費一次集計額：第1製造部門1,200,000円、第2製造部門950,000円、動力部門400,000円、修繕部門300,000円。',
      '動力部門（配賦基準：消費電力量）：第1製造部門600kWh、第2製造部門400kWh、修繕部門250kWh。',
      '修繕部門（配賦基準：修繕時間）：第1製造部門100時間、第2製造部門200時間、動力部門50時間。',
      '第1製造部門の予定配賦率：1,500円/時間（直接作業時間基準）。当月の第1製造部門実際直接作業時間は980時間であった。',
    ],
    columns: [
      { label: '項目', align: 'left' },
      { label: '区分', align: 'center' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      {
        cells: [
          { text: '第1製造部門費合計（二次集計後）', bold: true },
          { text: '直接配賦法', align: 'center', muted: true },
          { blankId: 'b1', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '第2製造部門費合計（二次集計後）', bold: true },
          { text: '直接配賦法', align: 'center', muted: true },
          { blankId: 'b2', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '第1製造部門 当月予定配賦額', bold: true },
          { text: '直接作業時間', align: 'center', muted: true },
          { blankId: 'b3', align: 'right', bold: true },
        ],
      },
      {
        highlight: 'total',
        cells: [
          { text: '第1製造部門 配賦差異（不利はマイナス）', bold: true },
          { text: '予定−実際', align: 'center', muted: true },
          { blankId: 'b4', align: 'right', bold: true },
        ],
      },
    ],
    blanks: [
      {
        id: 'b1',
        label: 'A（第1製造部門費合計）',
        prompt: '二次集計後の第1製造部門費合計（円）',
        inputType: 'number',
        answer: 1540000,
        unit: '円',
        points: 4,
        explanation: '1,200,000 ＋ 動力240,000（400,000×600/1,000）＋ 修繕100,000（300,000×100/300）＝ 1,540,000円。',
      },
      {
        id: 'b2',
        label: 'B（第2製造部門費合計）',
        prompt: '二次集計後の第2製造部門費合計（円）',
        inputType: 'number',
        answer: 1310000,
        unit: '円',
        points: 4,
        explanation: '950,000 ＋ 動力160,000（400,000×400/1,000）＋ 修繕200,000（300,000×200/300）＝ 1,310,000円。',
      },
      {
        id: 'b3',
        label: 'C（第1製造部門 予定配賦額）',
        prompt: '第1製造部門の当月予定配賦額（円）',
        inputType: 'number',
        answer: 1470000,
        unit: '円',
        points: 4,
        explanation: '予定配賦率1,500円/時間 × 実際直接作業時間980時間 ＝ 1,470,000円。',
      },
      {
        id: 'b4',
        label: 'D（第1製造部門 配賦差異）',
        prompt: '第1製造部門の配賦差異（不利はマイナス・円）',
        inputType: 'number',
        answer: -70000,
        unit: '円',
        points: 4,
        explanation: '予定1,470,000 − 実際1,540,000 ＝ -70,000円（不利差異）。',
      },
    ],
    summary:
      '直接配賦法では補助部門相互間の用役授受を無視し、製造部門のみの比率で二次集計を行います。',
    explanationSteps: [
      '動力部門400,000円 → 第1:第2＝600:400 → 第1へ240,000円、第2へ160,000円。',
      '修繕部門300,000円 → 第1:第2＝100:200 → 第1へ100,000円、第2へ200,000円。',
      '二次集計後合計：第1＝1,540,000円、第2＝1,310,000円（計2,850,000円＝一次集計合計と一致）。',
      '第1製造部門配賦差異：1,470,000 − 1,540,000 ＝ -70,000円（不利差異）。',
    ],
    totalPoints: 16,
  },
];

export const INDUSTRIAL_Q5_FULL_SETS: TableUnit[] = [
  {
    id: 'q5-full-01',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q5',
    subject: '工業簿記',
    category: '標準原価計算と差異分析',
    topic: '標準原価計算の差異分析（材料・労務・製造間接費三分法）',
    difficulty: 'standard',
    isFullSet: true,
    title: '第5問：標準原価差異分析（12点）',
    prompt:
      '次の標準原価カードと当月実績データにもとづき、各原価差異（A〜F）を求めなさい。有利差異は正の数、不利差異は先頭に「-」を付けること。製造間接費の差異分析は三分法（能率差異は変動費・固定費の合計配賦率基準）とする。',
    notes: [
      '標準原価カード（製品1個あたり）：直接材料費2kg×500円/kg＝1,000円／直接労務費3時間×1,200円/時間＝3,600円／製造間接費3時間×1,000円/時間＝3,000円（変動費率400円/時間、固定費率600円/時間）。',
      '月間基準操業度：1,500時間（固定費予算900,000円）。',
      '当月生産実績：完成品460個（月初・月末仕掛品なし）。',
      '当月実際データ：直接材料実際消費950kg（実際単価480円/kg）／直接労務実際時間1,400時間（実際賃率1,250円/時間）／製造間接費実際発生額1,480,000円。',
    ],
    columns: [
      { label: '原価差異項目', align: 'left' },
      { label: '差異金額（不利はマイナス・円）', align: 'right' },
    ],
    rows: [
      {
        cells: [
          { text: '直接材料費 価格差異', bold: true },
          { blankId: 'b1', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '直接材料費 数量差異', bold: true },
          { blankId: 'b2', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '直接労務費 賃率差異', bold: true },
          { blankId: 'b3', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '製造間接費 予算差異', bold: true },
          { blankId: 'b4', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '製造間接費 能率差異（合計配賦率基準）', bold: true },
          { blankId: 'b5', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '製造間接費 操業度差異', bold: true },
          { blankId: 'b6', align: 'right', bold: true },
        ],
      },
    ],
    blanks: [
      {
        id: 'b1',
        label: 'A（材料価格差異）',
        prompt: '直接材料費の価格差異（有利＋／不利−）',
        inputType: 'number',
        answer: 19000,
        unit: '円',
        points: 2,
        explanation: '（標準単価500 − 実際単価480）× 実際消費量950kg ＝ +19,000円（有利差異）。',
      },
      {
        id: 'b2',
        label: 'B（材料数量差異）',
        prompt: '直接材料費の数量差異（有利＋／不利−）',
        inputType: 'number',
        answer: -15000,
        unit: '円',
        points: 2,
        explanation: '（標準消費量920kg − 実際消費量950kg）× 標準単価500円 ＝ -15,000円（不利差異）。',
      },
      {
        id: 'b3',
        label: 'C（賃率差異）',
        prompt: '直接労務費の賃率差異（有利＋／不利−）',
        inputType: 'number',
        answer: -70000,
        unit: '円',
        points: 2,
        explanation: '（標準賃率1,200 − 実際賃率1,250）× 実際時間1,400時間 ＝ -70,000円（不利差異）。',
      },
      {
        id: 'b4',
        label: 'D（製造間接費 予算差異）',
        prompt: '製造間接費の予算差異（有利＋／不利−）',
        inputType: 'number',
        answer: -20000,
        unit: '円',
        points: 2,
        explanation: '予算許容額（400×1,400＋900,000＝1,460,000）− 実際発生額1,480,000 ＝ -20,000円（不利差異）。',
      },
      {
        id: 'b5',
        label: 'E（製造間接費 能率差異）',
        prompt: '製造間接費の能率差異（有利＋／不利−）',
        inputType: 'number',
        answer: -20000,
        unit: '円',
        points: 2,
        explanation: '（標準1,380時間 − 実際1,400時間）× 合計率1,000円/時間 ＝ -20,000円（不利差異）。',
      },
      {
        id: 'b6',
        label: 'F（製造間接費 操業度差異）',
        prompt: '製造間接費の操業度差異（有利＋／不利−）',
        inputType: 'number',
        answer: -60000,
        unit: '円',
        points: 2,
        explanation: '（実際1,400時間 − 基準1,500時間）× 固定費率600円/時間 ＝ -60,000円（不利差異）。',
      },
    ],
    summary:
      '標準原価差異は「標準−実際」の符号（プラス＝有利、マイナス＝不利）を保ち、シュラッター図で製造間接費の3差異を分解します。',
    explanationSteps: [
      '標準消費量＝460個×2kg＝920kg、標準作業時間＝460個×3時間＝1,380時間。',
      '直接材料費：価格差異+19,000円、数量差異-15,000円（計+4,000円）。',
      '直接労務費：賃率差異-70,000円（なお作業時間差異は(1,380−1,400)×1,200＝-24,000円）。',
      '製造間接費：予算許容額1,460,000 − 実際1,480,000 ＝ 予算差異-20,000円／能率差異-20,000円／操業度差異-60,000円（計-100,000円）。',
    ],
    totalPoints: 12,
  },
  {
    id: 'q5-full-02',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q5',
    subject: '工業簿記',
    category: '直接原価計算',
    topic: '直接原価計算・固定費調整・CVP分析',
    difficulty: 'standard',
    isFullSet: true,
    title: '第5問：直接原価計算とCVP分析（12点）',
    prompt:
      '次の単一製品の月次データにもとづき、直接原価計算の貢献利益・営業利益、固定費調整後の全部原価計算の営業利益、および損益分岐点売上高（A〜D）を求めなさい。',
    notes: [
      '販売単価：4,000円/個。変動製造原価：1,800円/個。変動販売費：200円/個。',
      '月間固定製造原価：900,000円（基準生産量900個、固定製造原価配賦率1,000円/個）。月間固定販管費：500,000円。',
      '当月の数量データ：月初製品在庫100個、当月生産量900個、当月販売量800個、月末製品在庫200個（月初と当月の単位原価は同一）。',
    ],
    columns: [
      { label: '項目', align: 'left' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      {
        cells: [
          { text: '貢献利益（直接原価計算）', bold: true },
          { blankId: 'b1', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '営業利益（直接原価計算）', bold: true },
          { blankId: 'b2', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '営業利益（全部原価計算・固定費調整後）', bold: true },
          { blankId: 'b3', align: 'right', bold: true },
        ],
      },
      {
        highlight: 'total',
        cells: [
          { text: '損益分岐点売上高', bold: true },
          { blankId: 'b4', align: 'right', bold: true },
        ],
      },
    ],
    blanks: [
      {
        id: 'b1',
        label: 'A（貢献利益）',
        prompt: '貢献利益の金額（円）',
        inputType: 'number',
        answer: 1600000,
        unit: '円',
        points: 3,
        explanation: '売上高（800×4,000＝3,200,000）− 変動費合計（800×2,000＝1,600,000）＝ 1,600,000円。',
      },
      {
        id: 'b2',
        label: 'B（営業利益・直接原価計算）',
        prompt: '直接原価計算の営業利益（円）',
        inputType: 'number',
        answer: 200000,
        unit: '円',
        points: 3,
        explanation: '貢献利益1,600,000 − 固定費合計（900,000＋500,000＝1,400,000）＝ 200,000円。',
      },
      {
        id: 'b3',
        label: 'C（営業利益・全部原価計算）',
        prompt: '全部原価計算の営業利益（円）',
        inputType: 'number',
        answer: 300000,
        unit: '円',
        points: 3,
        explanation: '固定費調整額＝（月末200−月初100）×1,000＝+100,000円。直接200,000＋100,000＝300,000円。',
      },
      {
        id: 'b4',
        label: 'D（損益分岐点売上高）',
        prompt: '損益分岐点売上高（円）',
        inputType: 'number',
        answer: 2800000,
        unit: '円',
        points: 3,
        explanation: '貢献利益率＝(4,000−2,000)÷4,000＝50%。固定費1,400,000÷0.5＝2,800,000円。',
      },
    ],
    summary:
      '生産量が販売量を上回る月は月末在庫に固定製造原価が繰り越されるため、全部原価計算の営業利益が直接原価計算より大きくなります。',
    explanationSteps: [
      '売上高3,200,000円 − 変動費1,600,000円 ＝ 貢献利益1,600,000円（貢献利益率50%）。',
      '直接原価計算営業利益：1,600,000 − 固定費1,400,000 ＝ 200,000円。',
      '固定費調整：（月末200個−月初100個）×1,000円/個 ＝ +100,000円 → 全部原価計算営業利益300,000円。',
      '損益分岐点売上高：1,400,000 ÷ 0.5 ＝ 2,800,000円（損益分岐点販売量700個）。',
    ],
    totalPoints: 12,
  },
];
