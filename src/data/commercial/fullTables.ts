import type { TableUnit } from '../../types';

/**
 * 商業簿記 本番形式の大問（FULL_SETS：段階4）
 * - Q2（第2問：20点 × 2セット）：株主資本等変動計算書／連結財務諸表
 * - Q3（第3問：20点 × 2セット）：損益計算書／貸借対照表
 * ※表の他の欄の足し引きだけで答えが分からない設計。
 * 2027年4月適用 出題区分表（2級）準拠。
 */
export const COMMERCIAL_Q2_FULL_SETS: TableUnit[] = [
  {
    id: 'q2-full-01',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q2',
    subject: '商業簿記',
    category: '株主資本等変動計算書',
    topic: '株主資本等変動計算書（増資・準備金上限・自己株式）',
    difficulty: 'standard',
    isFullSet: true,
    title: '第2問：株主資本等変動計算書（20点）',
    prompt:
      '次の当期首残高および当期中の変動資料にもとづき、株主資本等変動計算書の当期末残高（A〜G）にあてはまる金額（円）を入力しなさい。自己株式のマイナス残高は先頭に「-」を付けること。',
    notes: [
      '資料1（新株発行）：新株1,000株を1株3,000円で発行し、全額が普通預金に払い込まれた。資本金への組入額は会社法上の最低限度額とする。',
      '資料2（剰余金の配当と処分）：繰越利益剰余金を財源として配当5,000,000円および別途積立金の積立1,000,000円を決議した。あわせて会社法所定の利益準備金を積み立てた（資本金×1/4の上限判定を行うこと）。',
      '資料3（自己株式の処分）：保有する自己株式（期首1,000株・帳簿価額1株800円）のうち500株を1株950円で処分し、代金は普通預金で受け取った。',
      '資料4（当期純利益）：当期純利益は4,200,000円であった。',
    ],
    columns: [
      { label: '項目', align: 'left' },
      { label: '当期首残高', align: 'right' },
      { label: '当期末残高', align: 'right' },
    ],
    rows: [
      {
        cells: [
          { text: '資本金', bold: true },
          { text: '20,000,000', align: 'right' },
          { blankId: 'b1', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '資本準備金', bold: true },
          { text: '1,800,000', align: 'right' },
          { blankId: 'b2', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: 'その他資本剰余金', bold: true },
          { text: '0', align: 'right' },
          { blankId: 'b3', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '利益準備金', bold: true },
          { text: '1,600,000', align: 'right' },
          { blankId: 'b4', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '別途積立金', bold: true },
          { text: '4,000,000', align: 'right' },
          { blankId: 'b5', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '繰越利益剰余金', bold: true },
          { text: '8,000,000', align: 'right' },
          { blankId: 'b6', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '自己株式（控除項目はマイナス入力）', bold: true },
          { text: '-800,000', align: 'right' },
          { blankId: 'b7', align: 'right', bold: true },
        ],
      },
    ],
    blanks: [
      {
        id: 'b1',
        label: 'A（資本金・当期末残高）',
        prompt: '資本金の当期末残高（円）',
        inputType: 'number',
        answer: 21500000,
        unit: '円',
        points: 3,
        explanation: '期首20,000,000 ＋ 新株発行の最低資本金組入額（3,000,000×1/2＝1,500,000）＝ 21,500,000円。',
      },
      {
        id: 'b2',
        label: 'B（資本準備金・当期末残高）',
        prompt: '資本準備金の当期末残高（円）',
        inputType: 'number',
        answer: 3300000,
        unit: '円',
        points: 2,
        explanation: '期首1,800,000 ＋ 新株発行の資本準備金組入額1,500,000 ＝ 3,300,000円。',
      },
      {
        id: 'b3',
        label: 'C（その他資本剰余金・当期末残高）',
        prompt: 'その他資本剰余金の当期末残高（円）',
        inputType: 'number',
        answer: 75000,
        unit: '円',
        points: 3,
        explanation: '自己株式処分差益＝処分対価（500株×950円＝475,000）−帳簿価額（500株×800円＝400,000）＝ 75,000円。',
      },
      {
        id: 'b4',
        label: 'D（利益準備金・当期末残高）',
        prompt: '利益準備金の当期末残高（円）',
        inputType: 'number',
        answer: 2075000,
        unit: '円',
        points: 4,
        explanation: '配当の1/10は500,000円だが、上限額（増資後資本金21,500,000×1/4＝5,375,000）− 積立前準備金合計（3,300,000＋1,600,000＝4,900,000）＝ 475,000円となるため、1,600,000＋475,000＝2,075,000円。',
      },
      {
        id: 'b5',
        label: 'E（別途積立金・当期末残高）',
        prompt: '別途積立金の当期末残高（円）',
        inputType: 'number',
        answer: 5000000,
        unit: '円',
        points: 2,
        explanation: '期首4,000,000 ＋ 積立額1,000,000 ＝ 5,000,000円。',
      },
      {
        id: 'b6',
        label: 'F（繰越利益剰余金・当期末残高）',
        prompt: '繰越利益剰余金の当期末残高（円）',
        inputType: 'number',
        answer: 5725000,
        unit: '円',
        points: 3,
        explanation: '期首8,000,000 − 配当5,000,000 − 利益準備金積立475,000 − 別途積立金1,000,000 ＋ 当期純利益4,200,000 ＝ 5,725,000円。',
      },
      {
        id: 'b7',
        label: 'G（自己株式・当期末残高）',
        prompt: '自己株式の当期末残高（マイナス値で入力）',
        inputType: 'number',
        answer: -400000,
        unit: '円',
        points: 3,
        explanation: '期首-800,000（1,000株）＋ 処分分400,000（500株）＝ -400,000円（控除項目のためマイナス表記）。',
      },
    ],
    summary:
      '株主資本等変動計算書では、増資後の資本金をもとに準備金の1/4上限額を先に計算し、剰余金処分・自己株式処分差益・当期純利益を順次反映します。',
    explanationSteps: [
      '新株発行後：資本金21,500,000円、資本準備金3,300,000円。',
      '利益準備金上限：21,500,000 × 1/4 ＝ 5,375,000円。積立前の準備金合計4,900,000円との差額475,000円のみ積み立てます。',
      '自己株式処分：500株×(950−800)＝75,000円をその他資本剰余金へ計上し、自己株式残高は-400,000円となります。',
      '繰越利益剰余金：8,000,000 − 5,000,000 − 475,000 − 1,000,000 ＋ 4,200,000 ＝ 5,725,000円。',
      '（検算）株主資本合計：期首34,600,000＋3,000,000−5,000,000＋475,000＋4,200,000＝37,275,000円（A〜G合計と一致）。',
    ],
    totalPoints: 20,
  },
  {
    id: 'q2-full-02',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q2',
    subject: '商業簿記',
    category: '連結会計',
    topic: '連結財務諸表の作成（支配獲得初年度・ダウンストリーム）',
    difficulty: 'standard',
    isFullSet: true,
    title: '第2問：連結財務諸表の主要項目（20点）',
    prompt:
      'P社は×1年4月1日（当期首）にS社の発行済株式の80%を1,200,000円で取得し支配を獲得した。次の資料にもとづき、×2年3月31日決算の連結財務諸表における各金額（A〜F）を入力しなさい。',
    notes: [
      '支配獲得日（×1年4月1日）のS社純資産：資本金800,000円、資本剰余金200,000円、利益剰余金300,000円（時価と簿価は一致）。のれんは10年定額法で償却する。',
      '×2年3月期の個別数値（売上高・売上原価）：P社＝売上高4,500,000円／売上原価2,700,000円、S社＝売上高2,200,000円／売上原価1,400,000円。',
      '×2年3月期の個別数値（当期純利益・売掛金）：P社＝当期純利益600,000円／期末売掛金900,000円、S社＝当期純利益250,000円／期末売掛金450,000円。',
      '剰余金の配当：S社は当期中に50,000円の配当を実施し、P社は持分相当額40,000円を受取配当金（P社個別当期純利益に含まれている）に計上している。',
      '内部取引（ダウンストリーム）：期中、P社はS社へ商品を500,000円（利益率20%）で掛け販売した。期末時点でS社の期末商品にP社仕入分が150,000円残っており、P社のS社に対する売掛金120,000円が未決済である。',
    ],
    columns: [
      { label: '連結財務諸表 項目', align: 'left' },
      { label: '区分', align: 'center' },
      { label: '連結金額（円）', align: 'right' },
    ],
    rows: [
      {
        cells: [
          { text: '売上高', bold: true },
          { text: '連結P/L', align: 'center', muted: true },
          { blankId: 'b1', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '売上原価', bold: true },
          { text: '連結P/L', align: 'center', muted: true },
          { blankId: 'b2', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: 'のれん（期末残高）', bold: true },
          { text: '連結B/S', align: 'center', muted: true },
          { blankId: 'b3', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '売掛金', bold: true },
          { text: '連結B/S', align: 'center', muted: true },
          { blankId: 'b4', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '非支配株主持分（期末残高）', bold: true },
          { text: '連結B/S', align: 'center', muted: true },
          { blankId: 'b5', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '親会社株主に帰属する当期純利益', bold: true },
          { text: '連結P/L', align: 'center', muted: true },
          { blankId: 'b6', align: 'right', bold: true },
        ],
      },
    ],
    blanks: [
      {
        id: 'b1',
        label: 'A（連結売上高）',
        prompt: '連結損益計算書の売上高（円）',
        inputType: 'number',
        answer: 6200000,
        unit: '円',
        points: 3,
        explanation: '4,500,000 ＋ 2,200,000 − 内部売上高500,000 ＝ 6,200,000円。',
      },
      {
        id: 'b2',
        label: 'B（連結売上原価）',
        prompt: '連結損益計算書の売上原価（円）',
        inputType: 'number',
        answer: 3630000,
        unit: '円',
        points: 3,
        explanation: '合算4,100,000 − 内部仕入消去500,000 ＋ 期末未実現利益（150,000×20%＝30,000）＝ 3,630,000円。',
      },
      {
        id: 'b3',
        label: 'C（のれん・期末残高）',
        prompt: '連結貸借対照表ののれん（円）',
        inputType: 'number',
        answer: 144000,
        unit: '円',
        points: 3,
        explanation: '取得価額1,200,000 −（S社純資産1,300,000×80%＝1,040,000）＝160,000。当期償却16,000控除後＝144,000円。',
      },
      {
        id: 'b4',
        label: 'D（連結売掛金）',
        prompt: '連結貸借対照表の売掛金（円）',
        inputType: 'number',
        answer: 1230000,
        unit: '円',
        points: 3,
        explanation: '900,000 ＋ 450,000 − 内部債権消去120,000 ＝ 1,230,000円。',
      },
      {
        id: 'b5',
        label: 'E（非支配株主持分・期末）',
        prompt: '連結貸借対照表の非支配株主持分（円）',
        inputType: 'number',
        answer: 300000,
        unit: '円',
        points: 4,
        explanation: '期首（1,300,000×20%＝260,000）＋ 当期純利益帰属（250,000×20%＝50,000）− 配当（50,000×20%＝10,000）＝ 300,000円。',
      },
      {
        id: 'b6',
        label: 'F（親会社株主に帰属する当期純利益）',
        prompt: '親会社株主に帰属する当期純利益（円）',
        inputType: 'number',
        answer: 714000,
        unit: '円',
        points: 4,
        explanation: 'P600,000 ＋ S250,000 − のれん償却16,000 − 未実現利益30,000 − 受取配当金消去40,000 − 非支配帰属利益50,000 ＝ 714,000円。',
      },
    ],
    summary:
      '資本連結（のれん・非支配株主持分）と成果連結（内部取引・未実現利益・受取配当金消去）を組み合わせて各連結金額を算定します。',
    explanationSteps: [
      '支配獲得日のれん：1,200,000 − 1,300,000×80% ＝ 160,000円。当期償却額は16,000円（期末残高144,000円）。',
      '期末未実現利益（ダウンストリーム）：150,000 × 20% ＝ 30,000円（全額を親会社負担として売上原価に加算）。',
      '非支配株主持分：260,000 ＋ 50,000 − 10,000 ＝ 300,000円。',
      '親会社株主に帰属する当期純利益（検算）：P（600,000−受取配当40,000）＋ S持分（250,000×80%）− 16,000 − 30,000 ＝ 714,000円。',
    ],
    totalPoints: 20,
  },
];

export const COMMERCIAL_Q3_FULL_SETS: TableUnit[] = [
  {
    id: 'q3-full-01',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q3',
    subject: '商業簿記',
    category: '決算・財務諸表',
    topic: '決算整理後・損益計算書の作成',
    difficulty: 'standard',
    isFullSet: true,
    title: '第3問：損益計算書（20点）',
    prompt:
      '次の決算整理前残高試算表と決算整理事項にもとづき、損益計算書の各項目（A〜F）にあてはまる金額（円）を入力しなさい。',
    notes: [
      '整理前借方: 現金及び預金 3,200,000 / 売掛金 1,800,000 / 繰越商品 600,000 / 売買目的有価証券 400,000 / 建物 5,000,000 / 備品 1,000,000 / 仕入 4,200,000 / 給料 1,600,000 / 支払家賃 780,000 / 支払利息 90,000 / 仮払法人税等 100,000',
      '整理前貸方: 買掛金 900,000 / 貸倒引当金 12,000 / 建物減価償却累計額 1,200,000 / 備品減価償却累計額 400,000 / 借入金 2,000,000 / 資本金 4,000,000 / 繰越利益剰余金 1,158,000 / 売上 9,000,000 / 受取利息 100,000',
      '整理事項1（期末商品）：帳簿棚卸高520,000円、実地棚卸高500,000円、正味売却価額は取得原価以上。棚卸減耗損は売上原価の内訳とする。',
      '整理事項2（貸倒引当金）：売掛金の期末残高に対して2%を差額補充法により設定する。',
      '整理事項3（減価償却）：建物は定額法（耐用年数25年、残存価額0）、備品は定率法（償却率年25%、期首帳簿価額基準）により計上する。',
      '整理事項4（経過勘定）：支払家賃は当期12か月分＋翌期1か月分の計13か月分が支払済み（月額一定）。また借入金の未払利息が30,000円ある。',
      '整理事項5（有価証券）：売買目的有価証券の期末時価は460,000円である（評価損益は営業外損益）。',
      '整理事項6（法人税等）：税引前当期純利益の30%を「法人税、住民税及び事業税」として計上する（仮払法人税等との相殺後の未払額ではない年税額を入力）。',
    ],
    columns: [
      { label: '損益計算書 項目', align: 'left' },
      { label: '金額（円）', align: 'right' },
    ],
    rows: [
      {
        cells: [
          { text: '売上高', bold: true },
          { text: '9,000,000', align: 'right' },
        ],
      },
      {
        cells: [
          { text: '売上原価（棚卸減耗損を含む）', bold: true },
          { blankId: 'b1', align: 'right', bold: true },
        ],
      },
      {
        highlight: 'subtotal',
        cells: [
          { text: '売上総利益', bold: true },
          { blankId: 'b2', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '販売費及び一般管理費（資料計算）', muted: true },
          { text: '資料計算', align: 'right', muted: true },
        ],
      },
      {
        highlight: 'subtotal',
        cells: [
          { text: '営業利益', bold: true },
          { blankId: 'b3', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '営業外収益・営業外費用（資料計算）', muted: true },
          { text: '資料計算', align: 'right', muted: true },
        ],
      },
      {
        highlight: 'subtotal',
        cells: [
          { text: '経常利益（＝税引前当期純利益）', bold: true },
          { blankId: 'b4', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '法人税、住民税及び事業税', bold: true },
          { blankId: 'b5', align: 'right', bold: true },
        ],
      },
      {
        highlight: 'total',
        cells: [
          { text: '当期純利益', bold: true },
          { blankId: 'b6', align: 'right', bold: true },
        ],
      },
    ],
    blanks: [
      {
        id: 'b1',
        label: 'A（売上原価）',
        prompt: '損益計算書の売上原価（円）',
        inputType: 'number',
        answer: 4300000,
        unit: '円',
        points: 3,
        explanation: '期首600,000 ＋ 仕入4,200,000 − 期末帳簿520,000 ＋ 棚卸減耗損20,000 ＝ 4,300,000円。',
      },
      {
        id: 'b2',
        label: 'B（売上総利益）',
        prompt: '売上総利益（円）',
        inputType: 'number',
        answer: 4700000,
        unit: '円',
        points: 3,
        explanation: '売上高9,000,000 − 売上原価4,300,000 ＝ 4,700,000円。',
      },
      {
        id: 'b3',
        label: 'C（営業利益）',
        prompt: '営業利益（円）',
        inputType: 'number',
        answer: 2006000,
        unit: '円',
        points: 3,
        explanation: '販管費＝給料1,600,000＋家賃720,000＋貸倒引当金繰入24,000＋減価償却費350,000＝2,694,000円。4,700,000−2,694,000＝2,006,000円。',
      },
      {
        id: 'b4',
        label: 'D（経常利益）',
        prompt: '経常利益（円）',
        inputType: 'number',
        answer: 2046000,
        unit: '円',
        points: 4,
        explanation: '営業利益2,006,000 ＋（受取利息100,000＋有価証券評価益60,000）− 支払利息（90,000＋30,000）＝ 2,046,000円。',
      },
      {
        id: 'b5',
        label: 'E（法人税、住民税及び事業税）',
        prompt: '法人税、住民税及び事業税（円）',
        inputType: 'number',
        answer: 613800,
        unit: '円',
        points: 3,
        explanation: '税引前当期純利益2,046,000 × 30% ＝ 613,800円。',
      },
      {
        id: 'b6',
        label: 'F（当期純利益）',
        prompt: '当期純利益（円）',
        inputType: 'number',
        answer: 1432200,
        unit: '円',
        points: 4,
        explanation: '2,046,000 − 613,800 ＝ 1,432,200円。',
      },
    ],
    summary:
      '整理前T/Bに6項目の決算整理を反映し、売上原価 → 売上総利益 → 営業利益 → 経常利益 → 法人税等 → 当期純利益を順に算出します。',
    explanationSteps: [
      '売上原価：600,000 ＋ 4,200,000 − 500,000 ＝ 4,300,000円（棚卸減耗損20,000円は内訳に含まれる）。',
      '貸倒引当金繰入：1,800,000×2% − 12,000 ＝ 24,000円。',
      '減価償却費：建物（5,000,000÷25＝200,000）＋ 備品（(1,000,000−400,000)×25%＝150,000）＝ 350,000円。',
      '支払家賃：780,000 × 12/13 ＝ 720,000円（前払家賃60,000円）。',
      '営業外損益：受取利息100,000＋有価証券評価益60,000−支払利息120,000＝+40,000円 → 経常利益2,046,000円。',
      '法人税等：2,046,000×30%＝613,800円 → 当期純利益1,432,200円。',
    ],
    totalPoints: 20,
  },
  {
    id: 'q3-full-02',
    targetYear: 2027,
    version: '2027-v1',
    section: 'q3',
    subject: '商業簿記',
    category: '決算・財務諸表',
    topic: '決算整理後・貸借対照表の作成（リース・無形・引当金）',
    difficulty: 'standard',
    isFullSet: true,
    title: '第3問：貸借対照表の主要項目（20点）',
    prompt:
      '次の決算整理前残高試算表と決算整理事項にもとづき、決算整理後の貸借対照表に表示される各金額（A〜F）を入力しなさい。',
    notes: [
      '整理前借方: 普通預金 4,100,000 / 売掛金 1,400,000 / 電子記録債権 600,000 / 繰越商品 700,000 / 使用権資産 1,000,000 / ソフトウェア 500,000 / 仕入 3,800,000 / 販売費及び一般管理費 1,900,000',
      '整理前貸方: 買掛金 1,000,000 / 貸倒引当金 15,000 / リース負債 820,000 / 退職給付引当金 450,000 / 資本金 3,000,000 / 繰越利益剰余金 1,215,000 / 売上 7,500,000',
      '整理事項1（期末商品）：帳簿棚卸高680,000円、実地棚卸高660,000円、正味売却価額610,000円。棚卸減耗損および商品評価損を計上する。',
      '整理事項2（貸倒引当金）：売掛金と電子記録債権の合計額に対して2%を差額補充法により設定する。',
      '整理事項3（使用権資産）：期首取得原価1,000,000円、耐用年数5年・定額法・残存価額0（直接控除方式）で当期償却を行う。',
      '整理事項4（ソフトウェア）：期首取得原価500,000円、耐用年数5年・定額法・残存価額0（直接控除方式）で当期償却を行う。',
      '整理事項5（リース負債）：当期返済分の元本180,000円（普通預金から引落済み）が未記帳である。なお、利息は処理済みとする。',
      '整理事項6（退職給付引当金）：当期の退職給付費用150,000円を追加計上する。',
      '整理事項7（法人税等）：当期の法人税、住民税及び事業税350,000円を計上する（未払法人税等として処理）。',
    ],
    columns: [
      { label: '貸借対照表 項目', align: 'left' },
      { label: '区分', align: 'center' },
      { label: '期末金額（円）', align: 'right' },
    ],
    rows: [
      {
        cells: [
          { text: '売上債権（売掛金＋電子記録債権−貸倒引当金）', bold: true },
          { text: '流動資産', align: 'center', muted: true },
          { blankId: 'b1', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '商品', bold: true },
          { text: '流動資産', align: 'center', muted: true },
          { blankId: 'b2', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '使用権資産', bold: true },
          { text: '有形固定資産', align: 'center', muted: true },
          { blankId: 'b3', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: 'ソフトウェア', bold: true },
          { text: '無形固定資産', align: 'center', muted: true },
          { blankId: 'b4', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: 'リース負債', bold: true },
          { text: '負債', align: 'center', muted: true },
          { blankId: 'b5', align: 'right', bold: true },
        ],
      },
      {
        cells: [
          { text: '退職給付引当金', bold: true },
          { text: '固定負債', align: 'center', muted: true },
          { blankId: 'b6', align: 'right', bold: true },
        ],
      },
    ],
    blanks: [
      {
        id: 'b1',
        label: 'A（売上債権・純額）',
        prompt: '貸倒引当金控除後の売上債権合計（円）',
        inputType: 'number',
        answer: 1960000,
        unit: '円',
        points: 3,
        explanation: '（売掛金1,400,000＋電子記録債権600,000）＝2,000,000。貸倒引当金2%＝40,000を控除して1,960,000円。',
      },
      {
        id: 'b2',
        label: 'B（商品）',
        prompt: '貸借対照表の商品（円）',
        inputType: 'number',
        answer: 610000,
        unit: '円',
        points: 4,
        explanation: '棚卸減耗損20,000・商品評価損50,000控除後の正味売却価額610,000円を表示します。',
      },
      {
        id: 'b3',
        label: 'C（使用権資産）',
        prompt: '直接控除後の使用権資産（円）',
        inputType: 'number',
        answer: 800000,
        unit: '円',
        points: 3,
        explanation: '1,000,000 −（1,000,000÷5年＝200,000）＝ 800,000円。',
      },
      {
        id: 'b4',
        label: 'D（ソフトウェア）',
        prompt: '直接控除後のソフトウェア（円）',
        inputType: 'number',
        answer: 400000,
        unit: '円',
        points: 3,
        explanation: '500,000 −（500,000÷5年＝100,000）＝ 400,000円。',
      },
      {
        id: 'b5',
        label: 'E（リース負債）',
        prompt: '元本返済記帳後のリース負債（円）',
        inputType: 'number',
        answer: 640000,
        unit: '円',
        points: 4,
        explanation: '整理前820,000 − 未記帳元本返済180,000 ＝ 640,000円。',
      },
      {
        id: 'b6',
        label: 'F（退職給付引当金）',
        prompt: '追加計上後の退職給付引当金（円）',
        inputType: 'number',
        answer: 600000,
        unit: '円',
        points: 3,
        explanation: '整理前450,000 ＋ 当期繰入150,000 ＝ 600,000円。',
      },
    ],
    summary:
      '電子記録債権・商品評価損・使用権資産／リース負債・ソフトウェア・退職給付引当金を整理して貸借対照表の期末残高を算定します。',
    explanationSteps: [
      '売上債権純額：2,000,000 − 40,000 ＝ 1,960,000円（引当金繰入額は40,000−15,000＝25,000円）。',
      '商品：実地660,000円に対し正味売却価額610,000円が低いため610,000円。',
      '使用権資産：800,000円、ソフトウェア：400,000円（いずれも5年定額法・直接控除）。',
      'リース負債：820,000 − 180,000 ＝ 640,000円（普通預金残高は3,920,000円）。',
      '退職給付引当金：450,000 ＋ 150,000 ＝ 600,000円。',
      '（検算）資産合計7,690,000円 ＝ 負債合計2,590,000円 ＋ 純資産合計5,100,000円（当期純利益885,000円）。',
    ],
    totalPoints: 20,
  },
];
