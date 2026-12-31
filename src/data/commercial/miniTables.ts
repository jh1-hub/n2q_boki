import type { TableUnit } from '../../types';

/**
 * 商業簿記 ミニ表問題（段階2前半：4問）
 * - 株主資本等変動計算書（Q2_MINI_QUESTIONS：2問）
 * - 決算・財務諸表（Q3_MINI_QUESTIONS：2問）
 * 2027年4月適用 出題区分表（2級）準拠。
 */
export const COMMERCIAL_Q2_MINI_TABLES: TableUnit[] = [
  {
    id: 'cm-ssce-m1',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q2',
    subject: '商業簿記',
    category: '株主資本等変動計算書',
    topic: '株主資本等変動計算書（基礎）',
    difficulty: 'basic',
    isFullSet: false,
    title: '株主資本等変動計算書（増資・配当・純利益）',
    prompt:
      '次の資料にもとづき、株主資本等変動計算書の空欄（A〜E）にあてはまる金額（円）を入力しなさい。減少項目は先頭にマイナス（-）を付けて入力すること。',
    notes: [
      '新株の発行：払込金額2,000,000円（資本金への組入額は会社法上の最低限度額とする）。',
      '剰余金の配当：繰越利益剰余金を財源として配当1,000,000円を決議し、あわせて会社法所定の利益準備金を積み立てた。',
      '当期純利益：2,400,000円。',
    ],
    columns: [
      { label: '項目', align: 'left' },
      { label: '資本金', align: 'right' },
      { label: '資本準備金', align: 'right' },
      { label: '利益準備金', align: 'right' },
      { label: '繰越利益剰余金', align: 'right' },
      { label: '株主資本合計', align: 'right' },
    ],
    rows: [
      {
        cells: [
          { text: '当期首残高', bold: true },
          { text: '10,000,000', align: 'right' },
          { text: '1,000,000', align: 'right' },
          { text: '500,000', align: 'right' },
          { text: '3,000,000', align: 'right' },
          { text: '14,500,000', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '新株の発行' },
          { blankId: 'b1', align: 'right' },
          { blankId: 'b2', align: 'right' },
          { text: '-', align: 'center', muted: true },
          { text: '-', align: 'center', muted: true },
          { text: '2,000,000', align: 'right' },
        ],
      },
      {
        cells: [
          { text: '剰余金の配当' },
          { text: '-', align: 'center', muted: true },
          { text: '-', align: 'center', muted: true },
          { blankId: 'b3', align: 'right' },
          { text: '-1,100,000', align: 'right' },
          { blankId: 'b4', align: 'right' },
        ],
      },
      {
        cells: [
          { text: '当期純利益' },
          { text: '-', align: 'center', muted: true },
          { text: '-', align: 'center', muted: true },
          { text: '-', align: 'center', muted: true },
          { text: '2,400,000', align: 'right' },
          { text: '2,400,000', align: 'right' },
        ],
      },
      {
        highlight: 'total',
        cells: [
          { text: '当期末残高', bold: true },
          { text: '11,000,000', align: 'right', bold: true },
          { text: '2,000,000', align: 'right', bold: true },
          { text: '600,000', align: 'right', bold: true },
          { text: '4,300,000', align: 'right', bold: true },
          { blankId: 'b5', align: 'right', bold: true },
        ],
      },
    ],
    blanks: [
      {
        id: 'b1',
        label: 'A（資本金・新株の発行）',
        prompt: '新株発行による資本金の増加額（円）',
        inputType: 'number',
        answer: 1000000,
        unit: '円',
        points: 2,
        explanation: '会社法上の最低額として払込金額2,000,000円の1/2 ＝ 1,000,000円を資本金に組み入れます。',
      },
      {
        id: 'b2',
        label: 'B（資本準備金・新株の発行）',
        prompt: '新株発行による資本準備金の増加額（円）',
        inputType: 'number',
        answer: 1000000,
        unit: '円',
        points: 2,
        explanation: '払込金額2,000,000円 − 資本金1,000,000円 ＝ 1,000,000円。',
      },
      {
        id: 'b3',
        label: 'C（利益準備金・剰余金の配当）',
        prompt: '剰余金の配当に伴う利益準備金の積立額（円）',
        inputType: 'number',
        answer: 100000,
        unit: '円',
        points: 2,
        explanation: '配当額1,000,000円の1/10 ＝ 100,000円。積立後の準備金合計は資本金の1/4未満です。',
      },
      {
        id: 'b4',
        label: 'D（株主資本合計・剰余金の配当）',
        prompt: '剰余金の配当による株主資本合計の変動額（円、減少はマイナス）',
        inputType: 'number',
        answer: -1000000,
        unit: '円',
        points: 2,
        explanation: '利益準備金への振替は株主資本内の移動のため、株主資本合計は社外流出する配当金1,000,000円のみ減少します。',
      },
      {
        id: 'b5',
        label: 'E（株主資本合計・当期末残高）',
        prompt: '当期末の株主資本合計（円）',
        inputType: 'number',
        answer: 17900000,
        unit: '円',
        points: 2,
        explanation: '14,500,000 ＋ 2,000,000 − 1,000,000 ＋ 2,400,000 ＝ 17,900,000円（横合計も一致）。',
      },
    ],
    summary: '株主資本内の振替（準備金積立）は合計額を変えず、社外流出の配当のみ合計を減らす。',
    explanationSteps: [
      '新株の発行：払込額2,000,000円を資本金1,000,000円と資本準備金1,000,000円に分けます。',
      '剰余金の配当：準備金上限は資本金の1/4（増資前2,500,000円／増資後2,750,000円）であり、どちらでも100,000円の積立てが必要です。',
      '当期末株主資本合計：11,000,000 ＋ 2,000,000 ＋ 600,000 ＋ 4,300,000 ＝ 17,900,000円。',
    ],
    totalPoints: 10,
  },
  {
    id: 'cm-ssce-m2',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q2',
    subject: '商業簿記',
    category: '株主資本等変動計算書',
    topic: '株主資本等変動計算書（資本剰余金・評価差額金）',
    difficulty: 'standard',
    isFullSet: false,
    title: '株主資本等変動計算書（任意積立金・評価差額金）',
    prompt:
      '次の資料にもとづき、株主資本等変動計算書（一部抜粋）の空欄（A〜E）にあてはまる金額（円）を入力しなさい。減少項目は先頭にマイナス（-）を付けて入力すること。',
    notes: [
      '資本金20,000,000円、利益準備金1,000,000円は当期変動なし（資本金の1/4＝5,000,000円）。',
      'その他資本剰余金を財源とする配当1,000,000円を実施し、法定準備金を積み立てた。',
      '別途積立金に500,000円を積み立て、当期純利益は3,200,000円であった。',
      'その他有価証券の期末時価が取得原価より500,000円上昇（全部純資産直入法・税効果会計適用、法定実効税率30%）。',
    ],
    columns: [
      { label: '項目', align: 'left' },
      { label: '資本準備金', align: 'right' },
      { label: 'その他資本剰余金', align: 'right' },
      { label: '別途積立金', align: 'right' },
      { label: '繰越利益剰余金', align: 'right' },
      { label: 'その他有価証券評価差額金', align: 'right' },
    ],
    rows: [
      {
        cells: [
          { text: '当期首残高', bold: true },
          { text: '2,000,000', align: 'right' },
          { text: '3,000,000', align: 'right' },
          { text: '1,500,000', align: 'right' },
          { text: '4,000,000', align: 'right' },
          { text: '200,000', align: 'right' },
        ],
      },
      {
        cells: [
          { text: '剰余金の配当（資本剰余金）' },
          { blankId: 'b1', align: 'right' },
          { blankId: 'b2', align: 'right' },
          { text: '-', align: 'center', muted: true },
          { text: '-', align: 'center', muted: true },
          { text: '-', align: 'center', muted: true },
        ],
      },
      {
        cells: [
          { text: '別途積立金の積立て' },
          { text: '-', align: 'center', muted: true },
          { text: '-', align: 'center', muted: true },
          { blankId: 'b3', align: 'right' },
          { text: '-500,000', align: 'right' },
          { text: '-', align: 'center', muted: true },
        ],
      },
      {
        cells: [
          { text: '当期純利益' },
          { text: '-', align: 'center', muted: true },
          { text: '-', align: 'center', muted: true },
          { text: '-', align: 'center', muted: true },
          { text: '3,200,000', align: 'right' },
          { text: '-', align: 'center', muted: true },
        ],
      },
      {
        cells: [
          { text: '株主資本以外の当期変動' },
          { text: '-', align: 'center', muted: true },
          { text: '-', align: 'center', muted: true },
          { text: '-', align: 'center', muted: true },
          { text: '-', align: 'center', muted: true },
          { blankId: 'b4', align: 'right' },
        ],
      },
      {
        highlight: 'total',
        cells: [
          { text: '当期末残高', bold: true },
          { text: '2,100,000', align: 'right', bold: true },
          { text: '1,900,000', align: 'right', bold: true },
          { text: '2,000,000', align: 'right', bold: true },
          { blankId: 'b5', align: 'right', bold: true },
          { text: '550,000', align: 'right', bold: true },
        ],
      },
    ],
    blanks: [
      {
        id: 'b1',
        label: 'A（資本準備金・配当）',
        prompt: 'その他資本剰余金の配当に伴う資本準備金の積立額（円）',
        inputType: 'number',
        answer: 100000,
        unit: '円',
        points: 2,
        explanation: '配当1,000,000円の1/10 ＝ 100,000円。財源が資本剰余金なので資本準備金に積み立てます。',
      },
      {
        id: 'b2',
        label: 'B（その他資本剰余金・配当）',
        prompt: 'その他資本剰余金の減少額（円、マイナスで入力）',
        inputType: 'number',
        answer: -1100000,
        unit: '円',
        points: 2,
        explanation: '配当1,000,000円 ＋ 資本準備金積立100,000円 ＝ 1,100,000円減少（-1,100,000）。',
      },
      {
        id: 'b3',
        label: 'C（別途積立金）',
        prompt: '別途積立金の増加額（円）',
        inputType: 'number',
        answer: 500000,
        unit: '円',
        points: 2,
        explanation: '繰越利益剰余金から別途積立金へ500,000円を振り替えます。',
      },
      {
        id: 'b4',
        label: 'D（その他有価証券評価差額金）',
        prompt: '税効果適用後の当期変動額（円）',
        inputType: 'number',
        answer: 350000,
        unit: '円',
        points: 2,
        explanation: '評価益500,000円 × (1 − 0.30) ＝ 350,000円（残り150,000円は繰延税金負債）。',
      },
      {
        id: 'b5',
        label: 'E（繰越利益剰余金・当期末残高）',
        prompt: '繰越利益剰余金の当期末残高（円）',
        inputType: 'number',
        answer: 6700000,
        unit: '円',
        points: 2,
        explanation: '4,000,000 − 500,000 ＋ 3,200,000 ＝ 6,700,000円。',
      },
    ],
    summary: '資本剰余金配当は資本準備金と対応し、評価差額金は法定実効税率を控除した純額で表示する。',
    explanationSteps: [
      '資本準備金積立額：1,000,000円 × 1/10 ＝ 100,000円（資本金の1/4＝5,000,000円 − 既存準備金3,000,000円 ＝ 余裕2,000,000円以内）。',
      'その他資本剰余金の減少：-(1,000,000 ＋ 100,000) ＝ -1,100,000円。',
      'その他有価証券評価差額金の当期変動：500,000円 × (1 − 30%) ＝ 350,000円。',
      '繰越利益剰余金の期末残高：4,000,000 − 500,000 ＋ 3,200,000 ＝ 6,700,000円。',
    ],
    totalPoints: 10,
  },
];

export const COMMERCIAL_Q3_MINI_TABLES: TableUnit[] = [
  {
    id: 'cm-fs-m1',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q3',
    subject: '商業簿記',
    category: '決算・財務諸表',
    topic: '損益計算書の段階利益',
    difficulty: 'basic',
    isFullSet: false,
    title: '損益計算書（段階利益の算定）',
    prompt:
      '決算整理後の損益計算書について、空欄（A〜E）にあてはまる各段階利益の金額（円）を入力しなさい。',
    notes: [
      '販売費及び一般管理費の内訳：給料1,800,000円、減価償却費450,000円、その他600,000円（計2,850,000円）。',
      '法人税等調整額のマイナス（-50,000）は繰延税金資産の増加による税金の減額調整を表す。',
    ],
    columns: [
      { label: '科目', align: 'left' },
      { label: '金額（円）', align: 'right' },
      { label: '区分', align: 'center' },
    ],
    rows: [
      {
        cells: [
          { text: '売上高' },
          { text: '12,000,000', align: 'right' },
          { text: '営業収益', align: 'center', muted: true },
        ],
      },
      {
        cells: [
          { text: '売上原価' },
          { text: '7,200,000', align: 'right' },
          { text: '営業費用', align: 'center', muted: true },
        ],
      },
      {
        highlight: 'subtotal',
        cells: [
          { text: '売上総利益', bold: true },
          { blankId: 'b1', align: 'right', bold: true },
          { text: '段階利益①', align: 'center' },
        ],
      },
      {
        cells: [
          { text: '販売費及び一般管理費' },
          { text: '2,850,000', align: 'right' },
          { text: '営業費用', align: 'center', muted: true },
        ],
      },
      {
        highlight: 'subtotal',
        cells: [
          { text: '営業利益', bold: true },
          { blankId: 'b2', align: 'right', bold: true },
          { text: '段階利益②', align: 'center' },
        ],
      },
      {
        cells: [
          { text: '営業外収益' },
          { text: '180,000', align: 'right' },
          { text: '営業外', align: 'center', muted: true },
        ],
      },
      {
        cells: [
          { text: '営業外費用' },
          { text: '130,000', align: 'right' },
          { text: '営業外', align: 'center', muted: true },
        ],
      },
      {
        highlight: 'subtotal',
        cells: [
          { text: '経常利益', bold: true },
          { blankId: 'b3', align: 'right', bold: true },
          { text: '段階利益③', align: 'center' },
        ],
      },
      {
        cells: [
          { text: '特別利益（固定資産売却益）' },
          { text: '300,000', align: 'right' },
          { text: '特別', align: 'center', muted: true },
        ],
      },
      {
        cells: [
          { text: '特別損失（固定資産圧縮損）' },
          { text: '200,000', align: 'right' },
          { text: '特別', align: 'center', muted: true },
        ],
      },
      {
        highlight: 'subtotal',
        cells: [
          { text: '税引前当期純利益', bold: true },
          { blankId: 'b4', align: 'right', bold: true },
          { text: '段階利益④', align: 'center' },
        ],
      },
      {
        cells: [
          { text: '法人税、住民税及び事業税' },
          { text: '680,000', align: 'right' },
          { text: '税金', align: 'center', muted: true },
        ],
      },
      {
        cells: [
          { text: '法人税等調整額' },
          { text: '-50,000', align: 'right' },
          { text: '税効果', align: 'center', muted: true },
        ],
      },
      {
        highlight: 'total',
        cells: [
          { text: '当期純利益', bold: true },
          { blankId: 'b5', align: 'right', bold: true },
          { text: '最終利益', align: 'center' },
        ],
      },
    ],
    blanks: [
      {
        id: 'b1',
        label: '売上総利益',
        prompt: '売上総利益の金額（円）',
        inputType: 'number',
        answer: 4800000,
        unit: '円',
        points: 2,
        explanation: '12,000,000 − 7,200,000 ＝ 4,800,000円。',
      },
      {
        id: 'b2',
        label: '営業利益',
        prompt: '営業利益の金額（円）',
        inputType: 'number',
        answer: 1950000,
        unit: '円',
        points: 2,
        explanation: '4,800,000 − 2,850,000 ＝ 1,950,000円。',
      },
      {
        id: 'b3',
        label: '経常利益',
        prompt: '経常利益の金額（円）',
        inputType: 'number',
        answer: 2000000,
        unit: '円',
        points: 2,
        explanation: '1,950,000 ＋ 180,000 − 130,000 ＝ 2,000,000円。',
      },
      {
        id: 'b4',
        label: '税引前当期純利益',
        prompt: '税引前当期純利益の金額（円）',
        inputType: 'number',
        answer: 2100000,
        unit: '円',
        points: 2,
        explanation: '2,000,000 ＋ 300,000 − 200,000 ＝ 2,100,000円。',
      },
      {
        id: 'b5',
        label: '当期純利益',
        prompt: '当期純利益の金額（円）',
        inputType: 'number',
        answer: 1470000,
        unit: '円',
        points: 2,
        explanation: '2,100,000 − (680,000 − 50,000) ＝ 2,100,000 − 630,000 ＝ 1,470,000円。',
      },
    ],
    summary: '損益計算書は上から売上総利益→営業利益→経常利益→税引前→当期純利益の順に計算する。',
    explanationSteps: [
      '売上総利益 ＝ 12,000,000 − 7,200,000 ＝ 4,800,000円。',
      '営業利益 ＝ 4,800,000 − 2,850,000 ＝ 1,950,000円。',
      '経常利益 ＝ 1,950,000 ＋ 180,000 − 130,000 ＝ 2,000,000円。',
      '税引前当期純利益 ＝ 2,000,000 ＋ 300,000 − 200,000 ＝ 2,100,000円。',
      '当期純利益 ＝ 2,100,000 − (680,000 − 50,000) ＝ 1,470,000円。',
    ],
    totalPoints: 10,
  },
  {
    id: 'cm-fs-m2',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q3',
    subject: '商業簿記',
    category: '決算・財務諸表',
    topic: '貸借対照表の表示区分と合計',
    difficulty: 'standard',
    isFullSet: false,
    title: '貸借対照表（主要区分と貸借一致）',
    prompt:
      '決算整理後の貸借対照表について、空欄（A〜E）にあてはまる金額（円）を入力しなさい。',
    notes: [
      '貸倒引当金50,000円は売掛金からの控除項目としてマイナス表示している。',
      '建物は取得原価6,000,000円、建物減価償却累計額1,800,000円である。',
      'リース負債は1年以内返済予定200,000円（流動負債）とそれ以外600,000円（固定負債）に分けて表示している。',
      'その他有価証券の評価差額300,000円に対し法定実効税率30%で税効果会計を適用済み（繰延税金負債90,000円、その他有価証券評価差額金210,000円）。',
    ],
    columns: [
      { label: '科目・区分', align: 'left' },
      { label: '金額（円）', align: 'right' },
      { label: '補足', align: 'left' },
    ],
    rows: [
      {
        cells: [
          { text: '現金及び預金' },
          { text: '1,800,000', align: 'right' },
          { text: '流動資産', muted: true },
        ],
      },
      {
        cells: [
          { text: '売掛金（貸倒引当金控除前）' },
          { text: '2,500,000', align: 'right' },
          { text: '流動資産', muted: true },
        ],
      },
      {
        cells: [
          { text: '貸倒引当金' },
          { text: '-50,000', align: 'right' },
          { text: '評価勘定（控除）', muted: true },
        ],
      },
      {
        cells: [
          { text: '商品' },
          { text: '1,350,000', align: 'right' },
          { text: '棚卸資産', muted: true },
        ],
      },
      {
        highlight: 'subtotal',
        cells: [
          { text: '流動資産合計', bold: true },
          { blankId: 'b1', align: 'right', bold: true },
          { text: '空欄A', muted: true },
        ],
      },
      {
        cells: [
          { text: '建物（減価償却累計額控除後）' },
          { blankId: 'b2', align: 'right' },
          { text: '空欄B（有形固定資産）', muted: true },
        ],
      },
      {
        cells: [
          { text: '使用権資産（純額）' },
          { text: '800,000', align: 'right' },
          { text: '有形固定資産', muted: true },
        ],
      },
      {
        cells: [
          { text: 'ソフトウェア' },
          { text: '600,000', align: 'right' },
          { text: '無形固定資産', muted: true },
        ],
      },
      {
        cells: [
          { text: 'その他有価証券' },
          { text: '900,000', align: 'right' },
          { text: '投資その他の資産', muted: true },
        ],
      },
      {
        highlight: 'subtotal',
        cells: [
          { text: '固定資産合計', bold: true },
          { text: '6,500,000', align: 'right', bold: true },
          { text: '有形・無形・投資計', muted: true },
        ],
      },
      {
        highlight: 'total',
        cells: [
          { text: '資産合計', bold: true },
          { blankId: 'b3', align: 'right', bold: true },
          { text: '空欄C', muted: true },
        ],
      },
      {
        cells: [
          { text: '流動負債（買掛金・リース負債・未払法人税等）' },
          { text: '1,900,000', align: 'right' },
          { text: '1,400,000＋200,000＋300,000', muted: true },
        ],
      },
      {
        cells: [
          { text: '固定負債（長期借入金・リース負債・繰延税金負債）' },
          { text: '2,690,000', align: 'right' },
          { text: '2,000,000＋600,000＋90,000', muted: true },
        ],
      },
      {
        highlight: 'subtotal',
        cells: [
          { text: '負債合計', bold: true },
          { blankId: 'b4', align: 'right', bold: true },
          { text: '空欄D', muted: true },
        ],
      },
      {
        cells: [
          { text: '純資産合計（資本金・利益剰余金・評価差額金）' },
          { text: '7,510,000', align: 'right' },
          { text: '5,000,000＋2,300,000＋210,000', muted: true },
        ],
      },
      {
        highlight: 'total',
        cells: [
          { text: '負債・純資産合計', bold: true },
          { blankId: 'b5', align: 'right', bold: true },
          { text: '空欄E', muted: true },
        ],
      },
    ],
    blanks: [
      {
        id: 'b1',
        label: '流動資産合計',
        prompt: '流動資産合計の金額（円）',
        inputType: 'number',
        answer: 5600000,
        unit: '円',
        points: 2,
        explanation: '1,800,000 ＋ 2,500,000 − 50,000 ＋ 1,350,000 ＝ 5,600,000円。',
      },
      {
        id: 'b2',
        label: '建物（純額）',
        prompt: '建物の貸借対照表計上額（減価償却累計額控除後・円）',
        inputType: 'number',
        answer: 4200000,
        unit: '円',
        points: 2,
        explanation: '取得原価6,000,000円 − 建物減価償却累計額1,800,000円 ＝ 4,200,000円。',
      },
      {
        id: 'b3',
        label: '資産合計',
        prompt: '資産合計の金額（円）',
        inputType: 'number',
        answer: 12100000,
        unit: '円',
        points: 2,
        explanation: '流動資産合計5,600,000 ＋ 固定資産合計6,500,000 ＝ 12,100,000円。',
      },
      {
        id: 'b4',
        label: '負債合計',
        prompt: '負債合計の金額（円）',
        inputType: 'number',
        answer: 4590000,
        unit: '円',
        points: 2,
        explanation: '流動負債1,900,000 ＋ 固定負債2,690,000 ＝ 4,590,000円。',
      },
      {
        id: 'b5',
        label: '負債・純資産合計',
        prompt: '負債・純資産合計の金額（円）',
        inputType: 'number',
        answer: 12100000,
        unit: '円',
        points: 2,
        explanation: '負債合計4,590,000 ＋ 純資産合計7,510,000 ＝ 12,100,000円（資産合計と一致）。',
      },
    ],
    summary: '評価勘定（貸倒引当金・減価償却累計額）は資産から控除して純額で合計し、貸借一致を確認する。',
    explanationSteps: [
      '流動資産合計：1,800,000 ＋ 2,500,000 − 50,000 ＋ 1,350,000 ＝ 5,600,000円。',
      '建物純額：6,000,000 − 1,800,000 ＝ 4,200,000円（固定資産計：4,200,000 ＋ 800,000 ＋ 600,000 ＋ 900,000 ＝ 6,500,000円）。',
      '資産合計：5,600,000 ＋ 6,500,000 ＝ 12,100,000円。',
      '負債合計：1,900,000 ＋ 2,690,000 ＝ 4,590,000円。',
      '負債・純資産合計：4,590,000 ＋ 7,510,000 ＝ 12,100,000円（貸借一致）。',
    ],
    totalPoints: 10,
  },
];
